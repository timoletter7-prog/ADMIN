import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Gift,
  Users,
  Calendar,
  Activity,
  LogOut,
  Menu,
  X,
  User,
  FileText,
  Server,
  ShoppingCart
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Gift Cards', href: '/admin/giftcards', icon: Gift },
  { name: 'Shop Management', href: '/admin/shop', icon: ShoppingCart },
  { name: 'User Management', href: '/admin/users', icon: Users },
  { name: 'Events', href: '/admin/events', icon: Calendar },
  { name: 'Monitoring', href: '/admin/monitoring', icon: Activity },
];

export function AdminLayout({ children, title }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Top navigation bar */}
      <div className="bg-card border-b border-border shadow-lg">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-display font-bold text-glow-green">
              DeltaMC <span className="text-primary">Admin</span>
            </h1>
            <nav className="flex space-x-8">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "flex items-center px-5 py-3 text-sm font-medium rounded-xl transition-all duration-300",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg box-glow-green"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:box-glow-cyan"
                    )}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/admin/accounts" className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/admin/participants" className="flex items-center">
                      <Users className="mr-2 h-4 w-4" />
                      View Participants
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300" asChild>
                <a href="https://deltamc.nl" target="_blank" rel="noopener noreferrer">
                  <LogOut className="mr-2 h-5 w-5" />
                  Back to Site
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="bg-gradient-hero min-h-[calc(100vh-100px)]">
        {/* Page content */}
        <main className="px-8 py-10 max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
