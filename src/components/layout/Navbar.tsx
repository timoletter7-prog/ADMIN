import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  Gift,
  ShoppingCart,
  Users,
  Calendar,
  Activity,
  Settings,
  LogOut,
  User
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Gift Cards', href: '/admin/giftcards', icon: Gift },
  { name: 'Shop Management', href: '/admin/shop', icon: ShoppingCart },
  { name: 'User Management', href: '/admin/users', icon: Users },
  { name: 'Events', href: '/admin/events', icon: Calendar },
  { name: 'Monitoring', href: '/admin/monitoring', icon: Activity },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

const Navbar = () => {
  const location = useLocation();

  return (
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
                  <Link to="/admin/profile" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    Account
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/participants" className="flex items-center">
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
  );
};

export default Navbar;
