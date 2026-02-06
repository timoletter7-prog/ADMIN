import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase, Event, EventParticipant } from "@/lib/supabase";
import { Calendar, Users, ArrowRight, Clock, MapPin } from "lucide-react";
import Navbar from "@/components/layout/Navbar";

// Fetch all events from event_create table
const fetchEvents = async (): Promise<Event[]> => {
  try {
    const { data, error } = await supabase
      .from('event_create')
      .select('*')
      .order('event_date', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.warn('Database fetch failed, using mock data:', error);
    return mockEvents;
  }
};

// Mock events data
const mockEvents: Event[] = [
  {
    id: 1,
    name: 'Winter Survival Challenge',
    informatie: 'Overleef de winter met speciale challenges en verdien exclusieve rewards!',
    event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '14:00',
    prize: 'VIP Rank',
    max_participants: 100,
    is_active: true,
    icon: '❄️',
    image_url: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'PvP Tournament',
    informatie: 'Bewijs dat jij de beste PvP-er bent in onze maandelijkse tournament!',
    event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '16:00',
    prize: 'In-game Currency',
    max_participants: 32,
    is_active: true,
    icon: '⚔️',
    image_url: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    name: 'Build Competition',
    informatie: 'Laat je creativiteit zien en bouw het mooiste bouwwerk!',
    event_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '12:00',
    prize: 'Cosmetic Bundle',
    max_participants: 50,
    is_active: true,
    icon: '🏗️',
    image_url: null,
    created_at: new Date().toISOString(),
  },
];

// Mock participants data
const mockParticipants: Record<string, EventParticipant[]> = {
  'Winter Survival Challenge': [
    { id: 1, event_name: 'Winter Survival Challenge', username: 'Player1', created_at: '2023-12-01T10:00:00Z' },
    { id: 2, event_name: 'Winter Survival Challenge', username: 'Player2', created_at: '2023-12-01T11:00:00Z' },
    { id: 3, event_name: 'Winter Survival Challenge', username: 'Player3', created_at: '2023-12-01T12:00:00Z' },
  ],
  'PvP Tournament': [
    { id: 4, event_name: 'PvP Tournament', username: 'Player4', created_at: '2023-12-15T14:00:00Z' },
    { id: 5, event_name: 'PvP Tournament', username: 'Player5', created_at: '2023-12-15T15:00:00Z' },
  ],
  'Build Competition': [
    { id: 6, event_name: 'Build Competition', username: 'Player6', created_at: '2023-12-22T09:00:00Z' },
  ],
};

// Fetch participants for a specific event
const fetchEventParticipants = async (eventName: string): Promise<EventParticipant[]> => {
  try {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('event_name', eventName)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    // If database fetch fails, return mock data
    console.warn('Database fetch failed, using mock data:', error);
    return mockParticipants[eventName] || [];
  }
};

const ParticipantsPage = () => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['events'],
    queryFn: fetchEvents,
  });

  const { data: participants, isLoading: participantsLoading } = useQuery({
    queryKey: ['participants', selectedEvent?.name],
    queryFn: () => selectedEvent ? fetchEventParticipants(selectedEvent.name) : Promise.resolve([]),
    enabled: !!selectedEvent,
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-accent border border-accent/30 rounded-full bg-accent/10">
              <Users className="w-4 h-4" />
              Event Deelnemers
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Bekijk <span className="text-accent text-glow-cyan">Deelnemers</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Bekijk alle deelnemers per event.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Events List */}
            <div className="gaming-card">
              <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Events
              </h3>
              <div className="space-y-3">
                {eventsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : events?.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Geen events gevonden</p>
                  </div>
                ) : (
                  events?.map((event) => (
                    <div
                      key={event.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedEvent?.id === event.id
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                      }`}
                      onClick={() => setSelectedEvent(event)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{event.name}</h4>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(event.event_date).toLocaleDateString('nl-NL')} {event.time}
                            </span>
                            {event.max_participants && (
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                Max {event.max_participants}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Participants List */}
            <div className="gaming-card">
              <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-accent" />
                Deelnemers
              </h3>
              {selectedEvent ? (
                <div>
                  <h4 className="font-semibold mb-4">{selectedEvent.name}</h4>
                  {participantsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
                    </div>
                  ) : participants?.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Geen deelnemers gevonden</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {participants?.map((participant, index) => (
                        <div
                          key={participant.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-semibold">
                              {index + 1}
                            </span>
                            <span className="font-medium">{participant.username}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(participant.created_at).toLocaleDateString('nl-NL')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    Selecteer een event om de deelnemers te bekijken
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ParticipantsPage;
