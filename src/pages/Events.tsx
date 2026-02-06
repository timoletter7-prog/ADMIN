import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { supabase, Event } from "@/lib/supabase";
import { Calendar, Users, Gift, Clock, MapPin, ArrowRight, Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const fetchEvents = async (): Promise<Event[]> => {
  const { data, error } = await supabase
    .from('event_create')
    .select('*')
    .order('event_date', { ascending: true });

  if (error) throw error;
  return data || [];
};

const createEvent = async (eventData: Omit<Event, 'id' | 'created_at'>): Promise<Event> => {
  // Check for duplicate event (same name and date)
  const { data: existingEvents, error: checkError } = await supabase
    .from('event_create')
    .select('id')
    .eq('name', eventData.name)
    .eq('event_date', eventData.event_date);

  if (checkError) {
    throw checkError;
  }

  if (existingEvents && existingEvents.length > 0) {
    throw new Error('An event with this name and date already exists.');
  }

  const { data, error } = await supabase
    .from('event_create')
    .insert([eventData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const updateEvent = async (eventData: Event): Promise<Event> => {
  const { id, created_at, ...updateData } = eventData;
  const { data, error } = await supabase
    .from('event_create')
    .update(updateData)
    .eq('id', id)
    .select();

  if (error) {
    console.error('Update error:', error);
    throw error;
  }
  return data[0];
};

const deleteEvent = async (id: number): Promise<void> => {
  const { error } = await supabase
    .from('event_create')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

// Mock data when database is empty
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

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return 'Datum onbekend';
  }
  return date.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getTimeUntil = (dateString: string) => {
  const now = new Date();
  const eventDate = new Date(dateString);
  const diff = eventDate.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days < 0) return 'Nu bezig';
  if (days === 0) return 'Vandaag!';
  if (days === 1) return 'Morgen';
  return `Over ${days} dagen`;
};

const getIcon = (iconName: string | null) => {
  const iconMap: Record<string, string> = {
    'Trophy': '🏆',
    'Star': '⭐',
    'Zap': '⚡',
    'Users': '👥',
    'Sword': '⚔️',
    'Shield': '🛡️',
    'Crown': '👑',
    'Heart': '❤️',
    'Target': '🎯',
    'Gamepad': '🎮',
    'Flame': '🔥',
    'Gem': '💎',
    'Award': '🏅',
    'Skull': '💀',
  };
  return iconMap[iconName || ''] || '🎮';
};

const EventsPage = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: fetchEvents,
  });

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toISOString().slice(0, 16); // Format: yyyy-MM-ddThh:mm
  };

  const [formData, setFormData] = useState({
    name: '',
    informatie: '',
    event_date: getCurrentDateTime().split('T')[0],
    time: '14:00',
    prize: '',
    max_participants: '',
    is_active: true,
    icon: '',
    image_url: '',
  });

  const createMutation = useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Event created",
        description: "The event has been successfully created.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setEditingEvent(null);
      resetForm();
      toast({
        title: "Event updated",
        description: "The event has been successfully updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Event deleted",
        description: "The event has been successfully deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      informatie: '',
      event_date: getCurrentDateTime().split('T')[0],
      time: '14:00',
      prize: '',
      max_participants: '',
      is_active: true,
      icon: '',
      image_url: '',
    });
  };

  const handleCreate = () => {
    if (!formData.name.trim() || !formData.informatie.trim()) {
      toast({
        title: "Error",
        description: "Name and informatie are required.",
        variant: "destructive",
      });
      return;
    }

    // If no event_date provided or invalid, use the closest upcoming date (next Monday)
    let eventDate = formData.event_date;
    if (!eventDate || isNaN(new Date(eventDate).getTime())) {
      const today = new Date();
      const nextMonday = new Date(today);
      nextMonday.setDate(today.getDate() + (8 - today.getDay()) % 7 || 7);
      eventDate = nextMonday.toISOString().split('T')[0];
    }

    const eventData = {
      name: formData.name.trim(),
      informatie: formData.informatie.trim(),
      event_date: eventDate,
      time: formData.time,
      prize: formData.prize.trim() || null,
      max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
      is_active: formData.is_active,
      icon: formData.icon.trim() || null,
      image_url: formData.image_url.trim() || null,
    };
    createMutation.mutate(eventData);
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      informatie: event.informatie,
      event_date: event.event_date,
      time: event.time,
      prize: event.prize || '',
      max_participants: event.max_participants?.toString() || '',
      is_active: event.is_active,
      icon: event.icon || '',
      image_url: event.image_url || '',
    });
  };

  const handleUpdate = () => {
    if (!editingEvent) return;
    const eventData = {
      ...editingEvent,
      name: formData.name,
      informatie: formData.informatie,
      event_date: formData.event_date,
      time: formData.time,
      prize: formData.prize.trim() || null,
      max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
      is_active: formData.is_active,
      icon: formData.icon.trim() || null,
      image_url: formData.image_url.trim() || null,
    };
    updateMutation.mutate(eventData);
  };

  const displayEvents = events.length > 0 ? events : mockEvents;

  return (
    <AdminLayout title="Event Management">
      <div className="container px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-accent border border-accent/30 rounded-full bg-accent/10">
              <Calendar className="w-4 h-4" />
              Event Management
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Server <span className="text-accent text-glow-cyan">Events</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Manage server events, create new ones, and oversee participant registrations.
            </p>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" variant="glow">
                  <Plus className="w-5 h-5 mr-2" />
                  Create New Event
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                  <DialogDescription>
                    Fill in the details to create a new server event.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="informatie" className="text-right">
                      Informatie
                    </Label>
                    <Textarea
                      id="informatie"
                      value={formData.informatie}
                      onChange={(e) => setFormData({ ...formData, informatie: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="event_date" className="text-right">
                      Event Date
                    </Label>
                    <Input
                      id="event_date"
                      type="date"
                      value={formData.event_date}
                      onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="time" className="text-right">
                      Time
                    </Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="prize" className="text-right">
                      Prize
                    </Label>
                    <Input
                      id="prize"
                      value={formData.prize}
                      onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="max_participants" className="text-right">
                      Max Participants
                    </Label>
                    <Input
                      id="max_participants"
                      type="number"
                      value={formData.max_participants}
                      onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="image_url" className="text-right">
                      Image URL
                    </Label>
                    <Input
                      id="image_url"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="icon" className="text-right">
                      Icon
                    </Label>
                    <Input
                      id="icon"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      className="col-span-3"
                      placeholder="🎮"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Creating..." : "Create Event"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editingEvent} onOpenChange={(open) => !open && setEditingEvent(null)}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Edit Event</DialogTitle>
                  <DialogDescription>
                    Update the event details.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-name" className="text-right">
                      Name
                    </Label>
                    <Input
                      id="edit-name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-informatie" className="text-right">
                      Informatie
                    </Label>
                    <Textarea
                      id="edit-informatie"
                      value={formData.informatie}
                      onChange={(e) => setFormData({ ...formData, informatie: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-event_date" className="text-right">
                      Event Date
                    </Label>
                    <Input
                      id="edit-event_date"
                      type="date"
                      value={formData.event_date}
                      onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-time" className="text-right">
                      Time
                    </Label>
                    <Input
                      id="edit-time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-prize" className="text-right">
                      Prize
                    </Label>
                    <Input
                      id="edit-prize"
                      value={formData.prize}
                      onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-max_participants" className="text-right">
                      Max Participants
                    </Label>
                    <Input
                      id="edit-max_participants"
                      type="number"
                      value={formData.max_participants}
                      onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-image_url" className="text-right">
                      Image URL
                    </Label>
                    <Input
                      id="edit-image_url"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-icon" className="text-right">
                      Icon
                    </Label>
                    <Input
                      id="edit-icon"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      className="col-span-3"
                      placeholder="🎮"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleUpdate} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? "Updating..." : "Update Event"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="gaming-card animate-pulse">
                  <div className="h-16 w-16 bg-muted rounded-xl mb-4" />
                  <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-full mb-4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayEvents.map((event, index) => (
                <div
                  key={event.id}
                  className="gaming-card group animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Event icon */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent to-accent/60 flex items-center justify-center text-3xl">
                      {getIcon(event.icon)}
                    </div>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-accent/20 text-accent">
                      {getTimeUntil(event.event_date)}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-display font-bold mb-2 group-hover:text-accent transition-colors">
                    {event.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {event.informatie}
                  </p>

                  {/* Details */}
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4 text-accent" />
                      <span>{formatDate(event.event_date)}</span>
                    </div>
                    {event.max_participants && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4 text-accent" />
                        <span>Max {event.max_participants} deelnemers</span>
                      </div>
                    )}
                    {event.prize && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Gift className="w-4 h-4 text-accent" />
                        <span>Prijs: {event.prize}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(event)}
                      className="flex-1 group-hover:border-accent group-hover:text-accent"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Bewerken
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Event verwijderen</AlertDialogTitle>
                          <AlertDialogDescription>
                            Weet je zeker dat je "{event.name}" wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuleren</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMutation.mutate(event.id as number)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Verwijderen
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No events message */}
          {!isLoading && displayEvents.length === 0 && (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-display font-bold mb-2">Geen events gepland</h3>
              <p className="text-muted-foreground">
                Check later terug voor nieuwe events!
              </p>
            </div>
          )}


        </div>
    </AdminLayout>
  );
};

export default EventsPage;
