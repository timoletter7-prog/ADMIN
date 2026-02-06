import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { supabase, ShopItem } from "@/lib/supabase";
import { ShoppingCart, Star, Zap, Crown, Package, Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

const fetchShopItems = async (): Promise<ShopItem[]> => {
  const { data, error } = await supabase
    .from('shop')
    .select('*')
    .order('category', { ascending: true });
  
  if (error) throw error;
  return data || [];
};



const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'ranks': return Crown;
    case 'permissions': return Zap;
    case 'kits': return Package;
    case 'cosmetics': return Star;
    default: return Package;
  }
};

interface CartItem extends ShopItem {
  quantity: number;
}

const ShopPage = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['shopItems'],
    queryFn: fetchShopItems,
  });

  const displayItems = items;
  
  const categories = [...new Set(displayItems.map(item => item.category))];
  
  const filteredItems = displayItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !activeCategory || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item: ShopItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-primary border border-primary/30 rounded-full bg-primary/10">
              <ShoppingCart className="w-4 h-4" />
              Webshop
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Server <span className="text-primary text-glow-green">Shop</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upgrade je gameplay met ranks, permissions en exclusieve items!
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Zoek items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-card border-border"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={activeCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(null)}
              >
                Alles
              </Button>
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex gap-8">
            {/* Items Grid */}
            <div className="flex-grow">
              {isLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="gaming-card animate-pulse">
                      <div className="h-12 w-12 bg-muted rounded-xl mb-4" />
                      <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                      <div className="h-4 bg-muted rounded w-full mb-4" />
                      <div className="h-8 bg-muted rounded w-1/3" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredItems.map((item, index) => {
                    const Icon = getCategoryIcon(item.category);
                    const inCart = cart.find(i => i.id === item.id);
                    
                    return (
                      <div
                        key={item.id}
                        className="gaming-card group animate-fade-in-up"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        {/* Icon & Category */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                            <Icon className="w-6 h-6 text-background" />
                          </div>
                          <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                            {item.category}
                          </span>
                        </div>

                        {/* Content */}
                        <h3 className="text-lg font-display font-bold mb-2 group-hover:text-primary transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {item.description}
                        </p>

                        {/* Stock info */}
                        {item.stock !== null && (
                          <p className="text-xs text-muted-foreground mb-3">
                            {item.stock > 0 ? `${item.stock} op voorraad` : 'Uitverkocht'}
                          </p>
                        )}

                        {/* Price & Action */}
                        <div className="flex items-center justify-between pt-4 border-t border-border">
                          <span className="text-2xl font-display font-bold text-primary">
                            €{item.price.toFixed(2)}
                          </span>
                          <Button
                            variant={inCart ? "secondary" : "default"}
                            size="sm"
                            onClick={() => addToCart(item)}
                            disabled={item.stock === 0}
                          >
                            {inCart ? `(${inCart.quantity}) Toegevoegd` : 'Toevoegen'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cart Sidebar - Desktop */}
            <div className="hidden lg:block w-80 shrink-0">
              <div className="gaming-card sticky top-24">
                <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-primary" />
                  Winkelwagen
                  {cartCount > 0 && (
                    <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-primary text-primary-foreground">
                      {cartCount}
                    </span>
                  )}
                </h3>

                {cart.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-8">
                    Je winkelwagen is leeg
                  </p>
                ) : (
                  <>
                    <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                      {cart.map(item => (
                        <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                          <div className="flex-grow min-w-0">
                            <p className="font-medium text-sm truncate">{item.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.quantity}x €{item.price.toFixed(2)}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-border">
                      <div className="flex justify-between mb-4">
                        <span className="text-muted-foreground">Totaal:</span>
                        <span className="text-xl font-display font-bold text-primary">
                          €{cartTotal.toFixed(2)}
                        </span>
                      </div>
                      <Button variant="hero" className="w-full">
                        Afrekenen
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Cart Button */}
          {cart.length > 0 && (
            <div className="lg:hidden fixed bottom-4 left-4 right-4 z-50">
              <Button
                variant="hero"
                className="w-full"
                onClick={() => setShowCart(true)}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Bekijk Winkelwagen ({cartCount}) - €{cartTotal.toFixed(2)}
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShopPage;
