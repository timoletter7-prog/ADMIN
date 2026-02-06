import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { fetchBackupPurchases, fetchBackupPurchasesByItem, BackupPurchase } from '@/lib/supabase';
import { ShoppingCart, Package, Crown, Zap, Sparkles, Key, Users, Euro, Search } from 'lucide-react';

interface ShopItem {
  name: string;
  price: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
}

const shopItems: ShopItem[] = [
  // Ranks
  { name: 'Member+', price: '€4.99', category: 'ranks', icon: Crown },
  { name: 'Extreme', price: '€34.99', category: 'ranks', icon: Crown },
  { name: 'Mythic', price: '€24.99', category: 'ranks', icon: Crown },
  { name: 'Elite', price: '€14.99', category: 'ranks', icon: Crown },

  // Gadgets
  { name: 'Firework Gun', price: '€2.99', category: 'gadgets', icon: Zap },
  { name: 'Lightning Staff', price: '€7.99', category: 'gadgets', icon: Zap },
  { name: 'Teleport Gadget', price: '€12.99', category: 'gadgets', icon: Zap },
  { name: 'Parkour Gadget', price: '€7.99', category: 'gadgets', icon: Zap },
  { name: 'Grappling Hook', price: '€7.99', category: 'gadgets', icon: Zap },
  { name: 'Double Jump', price: '€4.99', category: 'gadgets', icon: Zap },

  // Trails
  { name: 'Heart Trail', price: '€4.99', category: 'trails', icon: Sparkles },
  { name: 'Enchant Trail', price: '€7.99', category: 'trails', icon: Sparkles },
  { name: 'Cloud Trail', price: '€2.99', category: 'trails', icon: Sparkles },
  { name: 'Nature Trail', price: '€3.99', category: 'trails', icon: Sparkles },
  { name: 'Ice Trail', price: '€5.99', category: 'trails', icon: Sparkles },
  { name: 'Void Trail', price: '€6.99', category: 'trails', icon: Sparkles },

  // Nametag Prefixes
  { name: 'IMMORTAL Prefix', price: '€6.99', category: 'prefixes', icon: Package },
  { name: 'DRAGON Prefix', price: '€3.99', category: 'prefixes', icon: Package },
  { name: 'SUS Prefix', price: '€0.99', category: 'prefixes', icon: Package },
  { name: 'Noob Prefix', price: '€0.99', category: 'prefixes', icon: Package },
  { name: 'Killer Prefix', price: '€2.99', category: 'prefixes', icon: Package },
  { name: 'VIP Prefix', price: '€8.99', category: 'prefixes', icon: Package },
  { name: 'Pro Prefix', price: '€2.99', category: 'prefixes', icon: Package },
  { name: 'Master Prefix', price: '€4.99', category: 'prefixes', icon: Package },

  // Skyblock Keys
  { name: 'Basic Key', price: '€1.99', category: 'skyblock-keys', icon: Key },
  { name: 'Common Key', price: '€2.99', category: 'skyblock-keys', icon: Key },
  { name: 'Rare Key', price: '€4.99', category: 'skyblock-keys', icon: Key },
  { name: 'Epic Key', price: '€7.99', category: 'skyblock-keys', icon: Key },
  { name: 'Legendary Key', price: '€11.99', category: 'skyblock-keys', icon: Key },
  { name: 'Mythic Key', price: '€15.99', category: 'skyblock-keys', icon: Key },

  // Lobby Keys
  { name: 'Bronze Key', price: '€1.99', category: 'lobby-keys', icon: Key },
  { name: 'Silver Key', price: '€2.99', category: 'lobby-keys', icon: Key },
  { name: 'Gold Key', price: '€4.99', category: 'lobby-keys', icon: Key },
  { name: 'Platinum Key', price: '€8.99', category: 'lobby-keys', icon: Key },
  { name: 'Diamond Key', price: '€11.99', category: 'lobby-keys', icon: Key },
  { name: 'Extreme Key', price: '€15.99', category: 'lobby-keys', icon: Key },
];

const categoryIcons = {
  ranks: Crown,
  gadgets: Zap,
  trails: Sparkles,
  prefixes: Package,
  'skyblock-keys': Key,
  'lobby-keys': Key,
};

const categoryNames = {
  ranks: 'Ranks',
  gadgets: 'Gadgets',
  trails: 'Trails',
  prefixes: 'Nametag Prefixes',
  'skyblock-keys': 'Skyblock Keys',
  'lobby-keys': 'Lobby Keys',
};

export default function ShopManagement() {
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    // Clear category filter when switching to items tab manually
    if (value === "items") {
      setSelectedCategory(null);
    }
  };
  const [purchases, setPurchases] = useState<BackupPurchase[]>([]);
  const [allPurchases, setAllPurchases] = useState<BackupPurchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAll, setLoadingAll] = useState(true);

  useEffect(() => {
    loadAllPurchases();
  }, []);

  useEffect(() => {
    if (selectedItem) {
      loadPurchasesForItem(selectedItem.name);
    }
  }, [selectedItem]);

  const loadAllPurchases = async () => {
    setLoadingAll(true);
    console.log('Debug: Loading all purchases for overview');
    try {
      const data = await fetchBackupPurchases();
      console.log('Debug: Fetched all purchases data:', data);
      setAllPurchases(data);
    } catch (error) {
      console.error('Error loading all purchases:', error);
    } finally {
      setLoadingAll(false);
    }
  };

  const loadPurchasesForItem = async (itemName: string) => {
    setLoading(true);
    console.log('Debug: Searching for purchases of item:', itemName);
    console.log('Debug: All purchases in memory:', allPurchases);
    try {
      const data = await fetchBackupPurchasesByItem(itemName);
      console.log('Debug: Fetched purchases data from API:', data);
      console.log('Debug: Filtered purchases from memory:', allPurchases.filter(p => p.item === itemName));
      setPurchases(data);
    } catch (error) {
      console.error('Error loading purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalSales = (itemName: string) => {
    return allPurchases.filter(p => p.item === itemName).length;
  };

  const getTotalRevenue = (itemName: string) => {
    const item = shopItems.find(i => i.name === itemName);
    if (!item) return 0;
    const price = parseFloat(item.price.replace('€', ''));
    return getTotalSales(itemName) * price;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shop Management</h1>
          <p className="text-gray-600">Manage shop items and view purchase statistics</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="items">All Items</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(categoryNames).map(([category, name]) => {
                const Icon = categoryIcons[category as keyof typeof categoryIcons];
                const itemsInCategory = shopItems.filter(item => item.category === category);
                const totalSales = itemsInCategory.reduce((sum, item) => sum + getTotalSales(item.name), 0);
                const totalRevenue = itemsInCategory.reduce((sum, item) => sum + getTotalRevenue(item.name), 0);

                return (
                  <Card
                    key={category}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => {
                      setSelectedCategory(category);
                      setActiveTab("items");
                    }}
                  >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{name}</CardTitle>
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{totalSales}</div>
                      <p className="text-xs text-muted-foreground">
                        Total sales: €{totalRevenue.toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="items" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {selectedCategory && (
                <Button
                  variant="outline"
                  onClick={() => setSelectedCategory(null)}
                >
                  Show All Items
                </Button>
              )}
            </div>
            {selectedCategory && (
              <div>
                <h2 className="text-xl font-semibold">
                  {categoryNames[selectedCategory as keyof typeof categoryNames]} Items
                </h2>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shopItems
                .filter(item => !selectedCategory || item.category === selectedCategory)
                .filter(item => !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((item) => {
                const Icon = item.icon;
                const totalSales = getTotalSales(item.name);
                const totalRevenue = getTotalRevenue(item.name);

                return (
                  <Dialog key={item.name}>
                    <DialogTrigger asChild>
                      <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedItem(item)}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {item.name}
                          </CardTitle>
                          <Badge variant="secondary">{item.price}</Badge>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{totalSales}</div>
                          <p className="text-xs text-muted-foreground">
                            Sales: €{totalRevenue.toFixed(2)}
                          </p>
                        </CardContent>
                      </Card>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Icon className="h-5 w-5" />
                          {item.name} - Purchase Details
                        </DialogTitle>
                        <DialogDescription>
                          Total sales: {totalSales} | Total revenue: €{totalRevenue.toFixed(2)}
                        </DialogDescription>
                      </DialogHeader>
                      <ScrollArea className="h-96">
                        {loading ? (
                          <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                          </div>
                        ) : purchases.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            No purchases found for this item
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {purchases.map((purchase) => (
                              <Card key={purchase.id}>
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <Users className="h-4 w-4 text-muted-foreground" />
                                      <span className="font-medium">{purchase.player}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <Euro className="h-4 w-4" />
                                      {item.price}
                                      <span>{new Date(purchase.created_at).toLocaleDateString()}</span>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        )}
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
