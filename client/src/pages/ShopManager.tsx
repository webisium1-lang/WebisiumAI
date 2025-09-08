import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Plus, 
  Edit, 
  Trash2, 
  X,
  Save,
  Bot
} from "lucide-react";
import type { Product, Site, Order } from "@shared/schema";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  images: string[];
  stock: number;
  isActive: boolean;
}

export default function ShopManager() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('products');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>({
    name: '',
    description: '',
    price: '',
    images: [''],
    stock: 0,
    isActive: true
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Check if user has Big plan access
  useEffect(() => {
    if (user && user.currentPlan !== 'big') {
      toast({
        title: "Accès restreint",
        description: "La boutique e-commerce nécessite le pack Big.",
        variant: "destructive",
      });
      setLocation("/dashboard");
    }
  }, [user, setLocation, toast]);

  const { data: site, isLoading: siteLoading } = useQuery<Site>({
    queryKey: ["/api/sites", id],
    enabled: isAuthenticated && !!id,
    retry: false,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/sites", id, "products"],
    enabled: isAuthenticated && !!id,
    retry: false,
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/sites", id, "orders"],
    enabled: isAuthenticated && !!id && activeTab === 'orders',
    retry: false,
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductForm) => {
      const response = await apiRequest("POST", `/api/sites/${id}/products`, {
        ...data,
        price: parseFloat(data.price),
        images: data.images.filter(img => img.trim() !== '')
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites", id, "products"] });
      setShowProductForm(false);
      resetProductForm();
      toast({
        title: "Produit créé",
        description: "Le produit a été ajouté avec succès.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible de créer le produit.",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ productId, data }: { productId: string; data: ProductForm }) => {
      const response = await apiRequest("PUT", `/api/products/${productId}`, {
        ...data,
        price: parseFloat(data.price),
        images: data.images.filter(img => img.trim() !== '')
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites", id, "products"] });
      setShowProductForm(false);
      setEditingProduct(null);
      resetProductForm();
      toast({
        title: "Produit mis à jour",
        description: "Les modifications ont été sauvegardées.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le produit.",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/products/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites", id, "products"] });
      toast({
        title: "Produit supprimé",
        description: "Le produit a été supprimé avec succès.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le produit.",
        variant: "destructive",
      });
    },
  });

  const generateProductDescriptionMutation = useMutation({
    mutationFn: async (productName: string) => {
      const response = await apiRequest("POST", "/api/ai/generate-content", {
        type: "product-description",
        prompt: `Créez une description de produit SEO-optimisée pour: ${productName}`,
        options: { length: "medium", tone: "commercial" }
      });
      return response.json();
    },
    onSuccess: (data) => {
      setProductForm(prev => ({ ...prev, description: data.content }));
      toast({
        title: "Description générée",
        description: "La description du produit a été générée par l'IA.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur IA",
        description: "La génération de description a échoué.",
        variant: "destructive",
      });
    },
  });

  const resetProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      price: '',
      images: [''],
      stock: 0,
      isActive: true
    });
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      images: product.images || [''],
      stock: product.stock || 0,
      isActive: product.isActive || true
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = (product: Product) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${product.name}" ?`)) {
      deleteProductMutation.mutate(product.id);
    }
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) {
      toast({
        title: "Formulaire incomplet",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }

    if (editingProduct) {
      updateProductMutation.mutate({ productId: editingProduct.id, data: productForm });
    } else {
      createProductMutation.mutate(productForm);
    }
  };

  const addImageField = () => {
    setProductForm(prev => ({
      ...prev,
      images: [...prev.images, '']
    }));
  };

  const updateImageField = (index: number, value: string) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.map((img, i) => i === index ? value : img)
    }));
  };

  const removeImageField = (index: number) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  if (authLoading || siteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Site non trouvé</h1>
          <Button onClick={() => setLocation("/dashboard")}>Retour au dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold">Boutique</h2>
          <p className="text-sm text-muted-foreground" data-testid="shop-site-name">{site.name}</p>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setActiveTab('products')}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg w-full text-left ${
                  activeTab === 'products' 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                data-testid="tab-products"
              >
                <Package className="w-5 h-5" />
                <span>Produits</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg w-full text-left ${
                  activeTab === 'orders' 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                data-testid="tab-orders"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Commandes</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg w-full text-left ${
                  activeTab === 'analytics' 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                data-testid="tab-analytics"
              >
                <BarChart3 className="w-5 h-5" />
                <span>Statistiques</span>
              </button>
            </li>
          </ul>
        </nav>
        <div className="p-4 border-t border-border">
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
            className="w-full"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour au dashboard
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {activeTab === 'products' && (
            <>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold">Gestion des produits</h1>
                <Button
                  onClick={() => {
                    resetProductForm();
                    setEditingProduct(null);
                    setShowProductForm(true);
                  }}
                  data-testid="add-product-button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un produit
                </Button>
              </div>

              {productsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Aucun produit</h3>
                  <p className="text-muted-foreground mb-4">Commencez par ajouter votre premier produit.</p>
                  <Button onClick={() => setShowProductForm(true)} data-testid="create-first-product">
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un produit
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product: Product) => (
                    <Card key={product.id} className="overflow-hidden">
                      {product.images && product.images[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-48 object-cover"
                          data-testid={`product-image-${product.id}`}
                        />
                      )}
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2" data-testid={`product-name-${product.id}`}>
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`product-description-${product.id}`}>
                          {product.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold" data-testid={`product-price-${product.id}`}>
                            €{product.price}
                          </span>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditProduct(product)}
                              data-testid={`edit-product-${product.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteProduct(product)}
                              data-testid={`delete-product-${product.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Quick Stats */}
              <div className="mt-8 grid md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" data-testid="stats-active-products">{products.filter((p: Product) => p.isActive).length}</div>
                    <div className="text-sm text-muted-foreground">Produits actifs</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" data-testid="stats-total-orders">-</div>
                    <div className="text-sm text-muted-foreground">Commandes ce mois</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" data-testid="stats-revenue">-</div>
                    <div className="text-sm text-muted-foreground">CA du mois</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" data-testid="stats-rating">-</div>
                    <div className="text-sm text-muted-foreground">Note moyenne</div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <div>
              <h1 className="text-2xl font-bold mb-8">Commandes</h1>
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Aucune commande pour le moment.</p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <h1 className="text-2xl font-bold mb-8">Statistiques</h1>
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Les statistiques détaillées seront disponibles prochainement.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle data-testid="product-form-title">
                  {editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingProduct(null);
                    resetProductForm();
                  }}
                  data-testid="close-product-form"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitProduct} className="space-y-6">
                <div>
                  <Label htmlFor="productName">Nom du produit *</Label>
                  <Input
                    id="productName"
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: Séance Photo Portrait"
                    required
                    data-testid="product-name-input"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="productDescription">Description</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => generateProductDescriptionMutation.mutate(productForm.name)}
                      disabled={!productForm.name || generateProductDescriptionMutation.isPending}
                      data-testid="generate-description-button"
                    >
                      <Bot className="w-4 h-4 mr-2" />
                      {generateProductDescriptionMutation.isPending ? 'Génération...' : 'Générer avec IA'}
                    </Button>
                  </div>
                  <Textarea
                    id="productDescription"
                    value={productForm.description}
                    onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Description détaillée du produit..."
                    rows={4}
                    data-testid="product-description-input"
                  />
                </div>

                <div>
                  <Label htmlFor="productPrice">Prix (€) *</Label>
                  <Input
                    id="productPrice"
                    type="number"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                    required
                    data-testid="product-price-input"
                  />
                </div>

                <div>
                  <Label htmlFor="productStock">Stock</Label>
                  <Input
                    id="productStock"
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                    data-testid="product-stock-input"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Images</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addImageField}
                      data-testid="add-image-field"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter une image
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {productForm.images.map((image, index) => (
                      <div key={index} className="flex space-x-2">
                        <Input
                          value={image}
                          onChange={(e) => updateImageField(index, e.target.value)}
                          placeholder="URL de l'image"
                          data-testid={`image-input-${index}`}
                        />
                        {productForm.images.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeImageField(index)}
                            data-testid={`remove-image-${index}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                      resetProductForm();
                    }}
                    className="flex-1"
                    data-testid="cancel-product-form"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createProductMutation.isPending || updateProductMutation.isPending}
                    data-testid="save-product-button"
                  >
                    {(createProductMutation.isPending || updateProductMutation.isPending) ? (
                      <>
                        <div className="w-4 h-4 mr-2 animate-spin border-2 border-white border-t-transparent rounded-full" />
                        Sauvegarde...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {editingProduct ? 'Mettre à jour' : 'Créer le produit'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
