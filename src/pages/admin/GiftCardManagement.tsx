import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Gift, Plus, Search, Eye, Ban, Trash2, RotateCcw } from 'lucide-react';
import { fetchGiftCards, createGiftCard, updateGiftCard, deleteGiftCard, Giftcard } from '@/lib/supabase';



export default function GiftCardManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isRedeemDialogOpen, setIsRedeemDialogOpen] = useState(false);

  const [giftCards, setGiftCards] = useState<Giftcard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGiftCards = async () => {
      try {
        const data = await fetchGiftCards();
        setGiftCards(data);
      } catch (error) {
        console.error('Error fetching gift cards:', error);
        toast({
          title: "Error",
          description: "Failed to load gift cards.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadGiftCards();
  }, []);

  const filteredCards = giftCards.filter(card => {
    const matchesSearch = card.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' ||
                         (selectedStatus === 'active' && !card.used) ||
                         (selectedStatus === 'used' && card.used);
    return matchesSearch && matchesStatus;
  });

  const handleCreateGiftCards = async (formData: FormData) => {
    const amount = parseFloat(formData.get('amount') as string);
    const quantity = parseInt(formData.get('quantity') as string);
    const description = formData.get('description') as string;
    const unlimitedUse = formData.get('unlimited_use') === 'on';

    try {
      for (let i = 0; i < quantity; i++) {
        const code = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        await createGiftCard({
          code: code.toUpperCase(),
          remaining: amount.toString(),
          event: !!description,
          used: false,
          used_at: null,
          percentage_discount: null,
          unlimited_use: unlimitedUse,
        });
      }

      // Reload gift cards
      const data = await fetchGiftCards();
      setGiftCards(data);

      setIsCreateDialogOpen(false);
      toast({
        title: "Gift cards created",
        description: `${quantity} gift cards worth €${amount} each created successfully.`,
      });
    } catch (error) {
      console.error('Error creating gift cards:', error);
      toast({
        title: "Error",
        description: "Failed to create gift cards.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteGiftCard = async (id: number) => {
    try {
      await deleteGiftCard(id);

      // Reload gift cards
      const data = await fetchGiftCards();
      setGiftCards(data);

      toast({
        title: "Gift card deleted",
        description: "Gift card has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting gift card:', error);
      toast({
        title: "Error",
        description: "Failed to delete gift card.",
        variant: "destructive",
      });
    }
  };

  const handleDisableGiftCard = async (code: string) => {
    const card = giftCards.find(card => card.code === code);
    if (!card) return;

    try {
      await updateGiftCard(card.id, {
        used: true,
        used_at: new Date().toISOString()
      });

      // Reload gift cards
      const data = await fetchGiftCards();
      setGiftCards(data);

      toast({
        title: "Gift card disabled",
        description: `Gift card ${code} has been disabled.`,
      });
    } catch (error: any) {
      console.error('Error disabling gift card:', error.message || error);
      toast({
        title: "Error",
        description: `Failed to disable gift card: ${error.message || 'Unknown error'}.`,
        variant: "destructive",
      });
    }
  };

  const handleReactivateGiftCard = async (code: string) => {
    const card = giftCards.find(card => card.code === code);
    if (!card) return;

    try {
      await updateGiftCard(card.id, {
        used: false,
        used_at: null
      });

      // Reload gift cards
      const data = await fetchGiftCards();
      setGiftCards(data);

      toast({
        title: "Gift card reactivated",
        description: `Gift card ${code} has been reactivated.`,
      });
    } catch (error: any) {
      console.error('Error reactivating gift card:', error.message || error);
      toast({
        title: "Error",
        description: `Failed to reactivate gift card: ${error.message || 'Unknown error'}.`,
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (card: Giftcard) => {
    if (card.used) {
      return <Badge variant="secondary">Used</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gift Card Management</h1>
            <p className="text-gray-600">Create, manage, and track gift card redemptions</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Cards
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Gift Cards</DialogTitle>
                  <DialogDescription>
                    Generate multiple gift cards with the same value and expiration.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); handleCreateGiftCards(new FormData(e.target as HTMLFormElement)); }} className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Amount (€)</Label>
                    <Input id="amount" name="amount" type="number" step="0.01" required />
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input id="quantity" name="quantity" type="number" min="1" required />
                  </div>
                  <div>
                    <Label htmlFor="description">Description/Event</Label>
                    <Input id="description" name="description" placeholder="Optional description" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="unlimited_use" name="unlimited_use" />
                    <Label htmlFor="unlimited_use">Unlimited use</Label>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Create Gift Cards</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Search Cards</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by code or event..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cards</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Gift Cards Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Gift Cards ({filteredCards.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCards.map((card) => (
                  <TableRow key={card.id}>
                    <TableCell className="font-mono font-medium">{card.code}</TableCell>
                    <TableCell>€{parseFloat(card.remaining).toFixed(2)}</TableCell>
                    <TableCell>{card.event || '-'}</TableCell>
                    <TableCell>{getStatusBadge(card)}</TableCell>
                    <TableCell>{new Date(card.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {!card.used && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDisableGiftCard(card.code)}
                          >
                            <Ban className="h-4 w-4" />
                          </Button>
                        )}
                        {card.used && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReactivateGiftCard(card.code)}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Weet je zeker dat je deze giftcard wilt verwijderen?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Giftcard code: {card.code}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuleren</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteGiftCard(card.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Ja verwijderen
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
