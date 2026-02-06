import Navbar from "@/components/layout/Navbar";
import RecentSupportersSection from "@/components/home/RecentSupportersSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Users, TrendingUp, User as UserIcon } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Admin <span className="text-primary text-glow-green">Dashboard</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Manage events, monitor participants, and oversee server activities.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="gaming-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Create Event
                </CardTitle>
                <CardDescription>
                  Add a new event to the server
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link to="/events">
                    <Plus className="w-4 h-4 mr-2" />
                    New Event
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="gaming-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-accent" />
                  View Participants
                </CardTitle>
                <CardDescription>
                  Manage event registrations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/participants">
                    <Users className="w-4 h-4 mr-2" />
                    Participants
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="gaming-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-secondary" />
                  Profile
                </CardTitle>
                <CardDescription>
                  Search player profiles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/profile">
                    <UserIcon className="w-4 h-4 mr-2" />
                    Profile
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Supporters */}
          <RecentSupportersSection />

        </div>
      </main>
    </div>
  );
};

export default Index;
