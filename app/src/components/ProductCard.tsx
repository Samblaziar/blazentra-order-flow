import { Plus, Package } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    is_available: boolean;
  };
  onAdd?: () => void;
  showAddButton?: boolean;
}

export const ProductCard = ({ product, onAdd, showAddButton = true }: ProductCardProps) => {
  return (
    <div className="bg-card rounded-xl overflow-hidden shadow-card hover:shadow-elevated transition-all group">
      {/* Product Image */}
      <div className="relative h-36 bg-secondary">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}
        
        {!product.is_available && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-sm font-medium text-muted-foreground">Unavailable</span>
          </div>
        )}
        
        {/* Add Button Overlay */}
        {showAddButton && product.is_available && onAdd && (
          <button
            onClick={onAdd}
            className="absolute inset-0 bg-accent/0 group-hover:bg-accent/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
          >
            <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </div>
          </button>
        )}
      </div>
      
      {/* Product Info */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {product.description}
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            <span className="text-accent font-bold text-sm">Ksh {product.price}</span>
          </div>
        </div>
        
        {/* Quick Add Button (Mobile) */}
        {showAddButton && product.is_available && onAdd && (
          <button
            onClick={onAdd}
            className="mt-3 w-full py-2 px-3 gradient-accent text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:hidden"
          >
            <Plus className="w-4 h-4" />
            Add to Order
          </button>
        )}
      </div>
    </div>
  );
};
