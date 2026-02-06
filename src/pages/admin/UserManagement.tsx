import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Search, User as UserIcon, Trash2, DollarSign, Crown, Shield, Info } from 'lucide-react';
import { fetchUsers, updateUser, deleteUser, fetchUserPurchases, fetchAdminGebruikers, updateAdminGebruiker, deleteAdminGebruiker, type User, type UserPurchase, type AdminGebruiker } from '@/lib/supabase';



export default function UserManagement(): JSX.Element {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false);
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [isPurchasesDialogOpen, setIsPurchasesDialogOpen] = useState(false);
  const [isEditAdminDialogOpen, setIsEditAdminDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<AdminGebruiker | null>(null);
  const [userPurchases, setUserPurchases] = useState<UserPurchase[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminGebruiker[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const [userData, adminData] = await Promise.all([
          fetchUsers(),
          fetchAdminGebruikers()
        ]);
        setUsers(userData);
        setAdminUsers(adminData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load data.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const roles = ['all', 'player', 'vip', 'moderator', 'admin'];

  const filteredPlayers = users.filter(user => {
    const matchesSearch = user.minecraft_username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const filteredAdmins = adminUsers.filter(admin => {
    const matchesSearch = admin.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (admin.email && admin.email.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const handleBalanceUpdate = async (formData: FormData) => {
    if (!selectedUser) return;

    const operation = formData.get('operation') as string;
    const amount = parseFloat(formData.get('amount') as string);

    const currentBalance = selectedUser.balance || 0;
    let newBalance = currentBalance;

    if (operation === 'add') {
      newBalance = currentBalance + amount;
    } else if (operation === 'subtract') {
      newBalance = Math.max(0, currentBalance - amount);
    } else if (operation === 'set') {
      newBalance = amount;
    }

    try {
      await updateUser(selectedUser.id, { balance: newBalance });

      // Reload users
      const data = await fetchUsers();
      setUsers(data);

      setIsBalanceDialogOpen(false);
      setSelectedUser(null);
      toast({
        title: "Balance updated",
        description: `${selectedUser.minecraft_username}'s balance updated to €${newBalance.toFixed(2)}.`,
      });
    } catch (error) {
      console.error('Error updating balance:', error);
      toast({
        title: "Error",
        description: "Failed to update balance.",
        variant: "destructive",
      });
    }
  };

  const handleRoleUpdate = async (userId: number, newRole: string) => {
    try {
      await updateUser(userId, { role: newRole });

      // Reload users
      const data = await fetchUsers();
      setUsers(data);

      const user = users.find(u => u.id === userId);
      toast({
        title: "Role updated",
        description: `${user?.minecraft_username}'s role changed to ${newRole}.`,
      });
    } catch (error) {
      console.error('Error updating role:', error);
      toast({
        title: "Error",
        description: "Failed to update role.",
        variant: "destructive",
      });
    }
  };

  const handleBanToggle = async (formData: FormData) => {
    if (!selectedUser) return;

    const isBanned = formData.get('action') === 'ban';
    const reason = formData.get('reason') as string;

    try {
      await updateUser(selectedUser.id, {
        is_banned: isBanned,
        ban_reason: isBanned ? reason : null
      });

      // Reload users
      const data = await fetchUsers();
      setUsers(data);

      setIsBanDialogOpen(false);
      setSelectedUser(null);
      toast({
        title: isBanned ? "Player banned" : "Player unbanned",
        description: `${selectedUser.minecraft_username} has been ${isBanned ? 'banned' : 'unbanned'}.`,
      });
    } catch (error) {
      console.error('Error updating ban status:', error);
      toast({
        title: "Error",
        description: "Failed to update ban status.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      await deleteUser(selectedUser.id);

      // Reload users
      const data = await fetchUsers();
      setUsers(data);

      setSelectedUser(null);
      toast({
        title: "User deleted",
        description: `${selectedUser.minecraft_username} has been deleted.`,
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: "Failed to delete user.",
        variant: "destructive",
      });
    }
  };

  const handleViewPurchases = async () => {
    if (!selectedUser) return;

    try {
      const purchases = await fetchUserPurchases(selectedUser.id);
      setUserPurchases(purchases);
      setIsPurchasesDialogOpen(true);
    } catch (error) {
      console.error('Error fetching user purchases:', error);
      toast({
        title: "Error",
        description: "Failed to load user purchases.",
        variant: "destructive",
      });
    }
  };

  const handleEditAdmin = async (formData: FormData) => {
    if (!selectedAdmin) return;

    const username = formData.get('username') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as string;

    try {
      await updateAdminGebruiker(selectedAdmin.id, { username, email, role });

      // Reload admins
      const data = await fetchAdminGebruikers();
      setAdminUsers(data);

      setIsEditAdminDialogOpen(false);
      setSelectedAdmin(null);
      toast({
        title: "Admin updated",
        description: `${username}'s details have been updated.`,
      });
    } catch (error) {
      console.error('Error updating admin:', error);
      toast({
        title: "Error",
        description: "Failed to update admin.",
        variant: "destructive",
      });
    }
  };

  const getRoleIcon = (role: string) => {
    return <UserIcon className="h-4 w-4" />;
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'moderator': return 'secondary';
      case 'vip': return 'default';
      default: return 'outline';
    }
  };

  return (
    <AdminLayout title="User Management">
      <div className="space-y-6">
        <div>
          <p className="text-gray-600">Manage user accounts, balances, roles, and sanctions</p>
        </div>

        <Tabs defaultValue="players" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="players">Players</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
          </TabsList>

          <TabsContent value="players" className="space-y-6">
            {/* Players Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="search">Search Players</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder="Search by username or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map(role => (
                          <SelectItem key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Players Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Players ({filteredPlayers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPlayers.map((player) => (
                      <TableRow key={player.id}>
                        <TableCell>
                          <div className="font-medium">{player.minecraft_username}</div>
                          <div className="text-sm text-gray-500">
                            Joined {new Date(player.created_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>{player.email || '-'}</TableCell>
                        <TableCell>
                          {player.is_banned ? (
                            <Badge variant="destructive">Banned</Badge>
                          ) : (
                            <Badge variant="secondary">Active</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(player);
                                handleViewPurchases();
                              }}
                            >
                              <Info className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(player);
                                handleDeleteUser();
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admins" className="space-y-6">
            {/* Admins Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="search-admins">Search Admins</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search-admins"
                        placeholder="Search by username or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Admins Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Admins ({filteredAdmins.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAdmins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell>
                          <div className="font-medium">{admin.username}</div>
                          <div className="text-sm text-gray-500">
                            Joined {new Date(admin.created_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>{admin.email || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(admin.role)} className="flex items-center gap-1 w-fit">
                            {getRoleIcon(admin.role)}
                            {admin.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {admin.last_login ? new Date(admin.last_login).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setIsEditAdminDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Balance Update Dialog */}
        <Dialog open={isBalanceDialogOpen} onOpenChange={setIsBalanceDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Player Balance</DialogTitle>
              <DialogDescription>
                Modify {selectedUser?.minecraft_username}'s account balance.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleBalanceUpdate(new FormData(e.target as HTMLFormElement)); }} className="space-y-4">
              <div>
                <Label htmlFor="operation">Operation</Label>
                <Select name="operation" defaultValue="add">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">Add to balance</SelectItem>
                    <SelectItem value="subtract">Subtract from balance</SelectItem>
                    <SelectItem value="set">Set balance to</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="amount">Amount (€)</Label>
                <Input id="amount" name="amount" type="number" step="0.01" required />
              </div>
              <DialogFooter>
                <Button type="submit">Update Balance</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Ban/Unban Dialog */}
        <Dialog open={isBanDialogOpen} onOpenChange={setIsBanDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedUser?.is_banned ? 'Unban' : 'Ban'} Player</DialogTitle>
              <DialogDescription>
                {selectedUser?.is_banned
                  ? `Remove the ban from ${selectedUser?.minecraft_username}.`
                  : `Ban ${selectedUser?.minecraft_username} from the server.`
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleBanToggle(new FormData(e.target as HTMLFormElement)); }} className="space-y-4">
              <input type="hidden" name="action" value={selectedUser?.is_banned ? 'unban' : 'ban'} />
              {!selectedUser?.is_banned && (
                <div>
                  <Label htmlFor="reason">Ban Reason</Label>
                  <Input id="reason" name="reason" placeholder="Reason for ban" required />
                </div>
              )}
              <DialogFooter>
                <Button type="submit">
                  {selectedUser?.is_banned ? 'Unban Player' : 'Ban Player'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Purchases Dialog */}
        <Dialog open={isPurchasesDialogOpen} onOpenChange={setIsPurchasesDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedUser?.minecraft_username}'s Purchases</DialogTitle>
              <DialogDescription>
                View all purchases made by {selectedUser?.minecraft_username}.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {userPurchases.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Item Type</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Purchase Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell>{purchase.item_name}</TableCell>
                        <TableCell>{purchase.item_type}</TableCell>
                        <TableCell>€{purchase.price}</TableCell>
                        <TableCell>{new Date(purchase.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p>No purchases found.</p>
              )}
            </div>
            <DialogFooter>
              <Button onClick={() => setIsPurchasesDialogOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Admin Dialog */}
        <Dialog open={isEditAdminDialogOpen} onOpenChange={setIsEditAdminDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Admin</DialogTitle>
              <DialogDescription>
                Update {selectedAdmin?.username}'s details.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleEditAdmin(new FormData(e.target as HTMLFormElement)); }} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input id="username" name="username" defaultValue={selectedAdmin?.username} required />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={selectedAdmin?.email || ''} />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select name="role" defaultValue={selectedAdmin?.role}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="player">Player</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit">Update Admin</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
