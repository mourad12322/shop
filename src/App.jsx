import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // SEARCH AND FILTER
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // SELECTED PRODUCT
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  // CHECKOUT
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");
  const [savedOrder, setSavedOrder] = useState(null);

  // WHATSAPP
  const whatsappNumber = "212699510053";

  // API URLS
  const productsUrl =
    "http://localhost/fashion-api/products.php";

  const orderUrl =
    "http://localhost/fashion-api/create_order.php";

  // LOAD PRODUCTS
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch(productsUrl);

        if (!response.ok) {
          throw new Error("Erreur lors du chargement.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Format des produits invalide.");
        }

        setProducts(data);

      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // CATEGORIES
  const categories = [
    ...new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    )
  ];

  // SEARCH AND FILTER
  const filteredProducts = products.filter((product) => {
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      category === "All" || product.category === category;

    return matchSearch && matchCategory;
  });

  // OPEN PRODUCT DETAILS
  const handleOpenProduct = (product) => {
    setSelectedProduct(product);

    const sizes = product.size
      ? product.size.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    setSelectedSize(sizes[0] || "");
    setQuantity(1);

    setShowCheckout(false);
    setSavedOrder(null);
    setOrderMessage("");

    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
  };

  // CLOSE MODAL
  const handleCloseProduct = () => {
    setSelectedProduct(null);
    setSelectedSize("");
    setQuantity(1);
    setShowCheckout(false);
    setSavedOrder(null);
    setOrderMessage("");
  };

  // AVAILABLE SIZES
  const availableSizes = selectedProduct?.size
    ? selectedProduct.size
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // STOCK
  const stock = selectedProduct
    ? Number(selectedProduct.stock)
    : 0;

  // TOTAL PRICE
  const totalPrice = selectedProduct
    ? Number(selectedProduct.price) * quantity
    : 0;

  // CHECKOUT
  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!selectedProduct) return;

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > stock
    ) {
      setOrderMessage("Quantité ou stock invalide.");
      return;
    }

    if (
      availableSizes.length > 0 &&
      !availableSizes.includes(selectedSize)
    ) {
      setOrderMessage("Veuillez choisir une taille.");
      return;
    }

    setSubmittingOrder(true);
    setOrderMessage("");

    try {
      const response = await fetch(orderUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: customerPhone.trim(),
          address: customerAddress.trim(),
          payment_method: "Paiement à la livraison",
          items: [
            {
              product_id: Number(selectedProduct.id),
              quantity: Number(quantity),
              size: selectedSize
            }
          ]
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Erreur lors de la commande."
        );
      }

      // ORDER SUCCESS
      setSavedOrder(data);
      setOrderMessage("Commande enregistrée avec succès !");

      // Refresh products and stock
      try {
        const productsResponse = await fetch(productsUrl);

        const updatedProducts = await productsResponse.json();

        if (productsResponse.ok && Array.isArray(updatedProducts)) {
          setProducts(updatedProducts);

          const updatedProduct = updatedProducts.find(
            (product) =>
              Number(product.id) === Number(selectedProduct.id)
          );

          if (updatedProduct) {
            setSelectedProduct(updatedProduct);
          }
        }
      } catch (refreshError) {
        console.error("Stock refresh error:", refreshError);
      }

    } catch (error) {
      setOrderMessage(error.message);
    } finally {
      setSubmittingOrder(false);
    }
  };

  // WHATSAPP MESSAGE
  const whatsappMessage = savedOrder
    ? `Bonjour, je viens de passer une commande.

Numéro de commande : ${savedOrder.order_id}
Client : ${customerName}
Téléphone : ${customerPhone}
Produit : ${selectedProduct.name}
Taille : ${selectedSize || "Non précisée"}
Quantité : ${quantity}
Total : ${savedOrder.total_price} DH
Adresse : ${customerAddress}

Merci !`
    : "";

  const whatsappLink =
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

  return (
    <div className="app" id="top">

      {/* HEADER */}
      <header>
        <h1>SAMRA STORE</h1>
        <p>Discover Your Style</p>
      </header>

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#top">Accueil</a>
        <a href="#collection">Collection</a>
        <a href="#collection">Nouveautés</a>
        <a href="#collection">Promotions</a>
        <a href="#contact">Contact</a>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">

        <div className="hero-copy">

          <span className="hero-kicker">
            NOUVELLE COLLECTION • 2026
          </span>

          <h2>
            L'élégance
            <br />
            <span>au féminin.</span>
          </h2>

          <p>
            Découvrez une collection pensée pour révéler
            votre beauté et votre personnalité.
          </p>

          <a href="#collection" className="hero-cta">
            Découvrir la collection →
          </a>

        </div>

        <div className="hero-art">

          <div className="hero-art-circle"></div>

          <div className="hero-art-content">
            <span>THE ART OF</span>
            <h3>Elegance</h3>
            <span>STYLE • BEAUTY • CONFIDENCE</span>
          </div>

          <div className="hero-art-number">
            01
          </div>

        </div>

      </section>

      {/* MAIN */}
      <main id="collection">

        <h2>Notre Collection</h2>

        {/* SEARCH AND FILTER */}
        <div className="filters">

          <input
            className="search-input"
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="filter-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >

            <option value="All">
              Toutes les catégories
            </option>

            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}

          </select>

        </div>

        {/* LOADING */}
        {loading && (
          <p className="status-msg">Chargement des produits...</p>
        )}

        {/* ERROR */}
        {error && (
          <p className="status-msg error">{error}</p>
        )}

        {/* PRODUCTS */}
        {!loading && !error && (

          <div className="products-grid">

            {filteredProducts.map((product) => (

              <div
                className="product-card"
                key={product.id}
                onClick={() => handleOpenProduct(product)}
              >

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                  />
                ) : (
                  <div className="product-image product-placeholder">
                    👗
                  </div>
                )}

                <h3>{product.name}</h3>

                <p>{product.category}</p>

                <strong>
                  {Number(product.price).toFixed(2)} DH
                </strong>

                <button
                  type="button"
                  className="details-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenProduct(product);
                  }}
                >
                  Voir détails
                </button>

              </div>

            ))}

            {filteredProducts.length === 0 && (
              <p className="status-msg">Aucun produit trouvé.</p>
            )}

          </div>

        )}

        {/* PRODUCT DETAILS MODAL */}
        {selectedProduct && (

          <div
            className="modal-overlay"
            onClick={handleCloseProduct}
          >

            <div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                className="close-btn"
                onClick={handleCloseProduct}
              >
                ✕
              </button>

              {/* PRODUCT IMAGE */}
              {selectedProduct.image ? (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="modal-image"
                />
              ) : (
                <div className="modal-image product-placeholder">
                  👗
                </div>
              )}

              <div className="modal-info">

                {/* ORDER SUCCESS */}
                {savedOrder ? (

                  <div className="order-success">

                    <h2>Commande réussie ! 🎉</h2>

                    <p>{orderMessage}</p>

                    <p>
                      <b>Numéro de commande :</b>
                      {" "}#{savedOrder.order_id}
                    </p>

                    <p>
                      <b>Produit :</b>
                      {" "}{selectedProduct.name}
                    </p>

                    <p>
                      <b>Quantité :</b>
                      {" "}{quantity}
                    </p>

                    <p>
                      <b>Total :</b>
                      {" "}{Number(savedOrder.total_price).toFixed(2)} DH
                    </p>

                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                      className="whatsapp-btn"
                    >
                      Envoyer via WhatsApp
                    </a>

                  </div>

                ) : (

                  <>

                    <h2>{selectedProduct.name}</h2>

                    <strong>
                      {Number(selectedProduct.price).toFixed(2)} DH
                    </strong>

                    <p>
                      {selectedProduct.description ||
                        "Aucune description disponible."}
                    </p>

                    <p>
                      <b>Catégorie :</b>
                      {" "}{selectedProduct.category}
                    </p>

                    <p>
                      <b>Couleur :</b>
                      {" "}{selectedProduct.color || "Non disponible"}
                    </p>

                    <p>
                      <b>Stock disponible :</b> {stock}
                    </p>

                    {/* SIZE */}
                    {availableSizes.length > 0 && (

                      <>
                        <label htmlFor="product-size">
                          Choisir la taille :
                        </label>

                        <select
                          id="product-size"
                          className="product-select"
                          value={selectedSize}
                          onChange={(e) =>
                            setSelectedSize(e.target.value)
                          }
                        >

                          {availableSizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}

                        </select>
                      </>

                    )}

                    {/* QUANTITY */}
                    <label htmlFor="product-quantity">
                      Choisir la quantité :
                    </label>

                    <input
                      id="product-quantity"
                      className="quantity-input"
                      type="number"
                      min="1"
                      max={stock}
                      value={quantity}
                      disabled={stock <= 0}
                      onChange={(e) => {
                        const value = Number(e.target.value);

                        setQuantity(
                          Math.max(
                            1,
                            Math.min(stock, value || 1)
                          )
                        );
                      }}
                    />

                    {/* TOTAL */}
                    <div className="total-price">
                      Total : {totalPrice.toFixed(2)} DH
                    </div>

                    {/* CHECKOUT BUTTON */}
                    {stock > 0 ? (

                      <button
                        type="button"
                        className="checkout-btn"
                        onClick={() => {
                          setShowCheckout(true);
                          setOrderMessage("");
                        }}
                      >
                        Commander maintenant
                      </button>

                    ) : (

                      <p>Produit indisponible.</p>

                    )}

                    {/* CHECKOUT FORM */}
                    {showCheckout && stock > 0 && (

                      <div className="checkout-section">

                        <h3>Informations du client</h3>

                        <form onSubmit={handleCheckout}>

                          <label>Nom complet</label>

                          <input
                            type="text"
                            placeholder="Votre nom"
                            value={customerName}
                            onChange={(e) =>
                              setCustomerName(e.target.value)
                            }
                            maxLength={150}
                            required
                          />

                          <label>Téléphone</label>

                          <input
                            type="tel"
                            placeholder="Votre numéro de téléphone"
                            value={customerPhone}
                            onChange={(e) =>
                              setCustomerPhone(e.target.value)
                            }
                            maxLength={20}
                            required
                          />

                          <label>Adresse de livraison</label>

                          <textarea
                            placeholder="Votre adresse complète"
                            value={customerAddress}
                            onChange={(e) =>
                              setCustomerAddress(e.target.value)
                            }
                            required
                          />

                          <p className="payment-info">
                            Paiement à la livraison
                          </p>

                          <button
                            type="submit"
                            className="confirm-order-btn"
                            disabled={submittingOrder}
                          >
                            {submittingOrder
                              ? "Enregistrement..."
                              : "Confirmer la commande"}
                          </button>

                        </form>

                        {orderMessage && !savedOrder && (
                          <p className="order-error">
                            {orderMessage}
                          </p>
                        )}

                      </div>

                    )}

                  </>

                )}

              </div>

            </div>

          </div>

        )}

      </main>

      {/* FOOTER */}
      <footer className="site-footer" id="contact">
        <h3>FASHION STORE</h3>
        <p>Paiement à la livraison • Livraison partout au Maroc</p>
        <p>
          Contact :{" "}
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </p>
        <p>© 2026 Fashion Store</p>
      </footer>

    </div>
  );
}

export default App;