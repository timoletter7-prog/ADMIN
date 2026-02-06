import { useQuery } from "@tanstack/react-query";
import { supabase, RecentSupporter } from "@/lib/supabase";
import { Heart, Gift, Crown, Star } from "lucide-react";

const fetchRecentSupporters = async (): Promise<RecentSupporter[]> => {
  const { data, error } = await supabase
    .from('recent_supporters')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(8);

  if (error) throw error;
  return data || [];
};

const getItemIcon = (item: string) => {
  if (item.toLowerCase().includes('rank') || item.toLowerCase().includes('vip')) return Crown;
  if (item.toLowerCase().includes('cosmetic')) return Star;
  if (item.toLowerCase().includes('bundle')) return Gift;
  return Heart;
};

const RecentSupportersSection = () => {
  const { data: supporters = [], isLoading } = useQuery({
    queryKey: ['recentSupporters'],
    queryFn: fetchRecentSupporters,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const displaySupporters = supporters;

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-secondary/10 rounded-full blur-3xl" />
      
      <div className="container relative z-10 px-4">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-black border border-secondary/30 rounded-full bg-secondary/10">
            <Heart className="w-4 h-4" />
            Recent Activity
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            Recente <span className="text-black">Supporters</span>
          </h2>
          <p className="text-lg text-black max-w-2xl mx-auto">
            Latest purchases and supporter activities
          </p>
        </div>

        {/* Supporters list */}
        <div className="max-w-4xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="gaming-card animate-pulse">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-muted" />
                    <div className="flex-grow">
                      <div className="h-4 bg-muted rounded w-24 mb-2" />
                      <div className="h-3 bg-muted rounded w-32" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displaySupporters.map((supporter, index) => {
                const Icon = getItemIcon(supporter.item);
                return (
                  <div
                    key={supporter.id}
                    className="gaming-card flex items-center gap-4 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Avatar/Icon */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-secondary/60 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 text-background" />
                    </div>

                    {/* Info */}
                    <div className="flex-grow min-w-0">
                      <h4 className="font-display font-semibold text-black truncate">{supporter.name}</h4>
                      <p className="text-sm text-black truncate">
                        heeft <span className="text-black">{supporter.item}</span> gekocht
                      </p>
                    </div>

                    {/* Time */}
                    <div className="text-xs text-black shrink-0">
                      {new Date(supporter.created_at).toLocaleDateString('nl-NL', { 
                        day: 'numeric', 
                        month: 'short' 
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>


      </div>
    </section>
  );
};

export default RecentSupportersSection;
