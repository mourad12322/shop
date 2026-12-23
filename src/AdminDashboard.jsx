import { useEffect, useState } from "react";
import "./AdminDashboard.css";

function AdminDashboard({ admin, onLogout }) {

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ORDERS
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersMessage, setOrdersMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // PRODUCT FORM
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [stock, setStock] = useState("");

  // API URLS
  const apiUrl =
    "http://localhost/fashion-api/admin_products.php";

  const ordersUrl =
    "http://localhost/fashion-api/admin_orders.php";

  const uploadUrl =
    "http://localhost/fashion-api/upload_image.php";

  // LOAD PRODUCTS
  const loadProducts = async () => {
    try {
      const response = await fetch(apiUrl, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement");
      }

      setProducts(data.products);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD ORDERS
  const loadOrders = async () => {
    try {
      const response = await fetch(ordersUrl, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement");
      }

      setOrders(data.orders);

    } catch (error) {
      setOrdersMessage(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  // LOAD DATA
  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  // RESET FORM
  const resetForm = () => {

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setName("");
    setDescription("");
    setPrice("");
    setImage("");

    setSelectedImage(null);
    setImagePreview("");

    setCategory("");
    setSize("");
    setColor("");
    setStock("");

    setEditingId(null);
  };

  // SELECT IMAGE
  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Format accepté : JPG, PNG et WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image trop volumineuse. Maximum 5 MB.");
      e.target.value = "";
      return;
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));

    setMessage("");
  };

  // ADD OR UPDATE PRODUCT
  const handleSaveProduct = async (e) => {

    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {

      let imageUrl = image;

      // UPLOAD IMAGE
      if (selectedImage) {

        const formData = new FormData();

        formData.append("image", selectedImage);

        const uploadResponse = await fetch(uploadUrl, {
          method: "POST",
          credentials: "include",
          body: formData
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData.success) {
          throw new Error(
            uploadData.message || "Erreur lors de l'upload."
          );
        }

        imageUrl = uploadData.image;
      }

      // PRODUCT DATA
      const productData = {
        name,
        description,
        price,
        image: imageUrl,
        category,
        size,
        color,
        stock
      };

      if (editingId !== null) {
        productData.id = editingId;
      }

      // ADD OR UPDATE
      const response = await fetch(apiUrl, {
        method: editingId !== null ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur.");
      }

      setMessage(data.message);

      resetForm();

      await loadProducts();

    } catch (error) {

      setMessage(error.message);

    } finally {

      setSaving(false);

    }
  };

  // EDIT PRODUCT
  const handleEditProduct = (product) => {

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setEditingId(product.id);

    setName(product.name || "");
    setDescription(product.description || "");
    setPrice(product.price || "");
    setImage(product.image || "");

    setSelectedImage(null);
    setImagePreview(product.image || "");

    setCategory(product.category || "");
    setSize(product.size || "");
    setColor(product.color || "");
    setStock(product.stock ?? "");

    setMessage("");

    document.getElementById("product-form").scrollIntoView({
      behavior: "smooth"
    });
  };

  // CANCEL EDIT
  const handleCancelEdit = () => {

    resetForm();
    setMessage("");

  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (id) => {

    const confirmDelete = window.confirm(
      "Voulez-vous vraiment supprimer ce produit ?"
    );

    if (!confirmDelete) return;

    setMessage("");

    try {

      const response = await fetch(apiUrl, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ id })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de suppression");
      }

      if (Number(editingId) === Number(id)) {
        resetForm();
      }

      setMessage(data.message);

      await loadProducts();

    } catch (error) {

      setMessage(error.message);

    }
  };

  // UPDATE ORDER STATUS
  const handleUpdateOrder = async (id, status) => {

    setUpdatingOrderId(Number(id));
    setOrdersMessage("");

    try {

      const response = await fetch(ordersUrl, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id,
          status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de modification");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          Number(order.id) === Number(id)
            ? { ...order, status }
            : order
        )
      );

      setOrdersMessage("Statut modifié avec succès !");

    } catch (error) {

      setOrdersMessage(error.message);

    } finally {

      setUpdatingOrderId(null);

    }
  };

  // WHATSAPP LINK
  const getOrderWhatsAppLink = (order) => {

    let phone = String(order.phone || "").replace(/\D/g, "");

    if (phone.startsWith("00")) {
      phone = phone.slice(2);
    }

    if (phone.startsWith("0")) {
      phone = "212" + phone.slice(1);

    } else if (!phone.startsWith("212") && phone.length === 9) {
      phone = "212" + phone;
    }

    if (!phone.startsWith("212") || phone.length !== 12) {
      return null;
    }

    const items = (order.items || [])
      .map((item) => {
        return `${item.product_name || "Produit"} - Quantité: ${item.quantity} - Taille: ${item.size || "Non précisée"}`;
      })
      .join("\n");

    const whatsappMessage = `Bonjour ${order.customer_name},

Nous avons bien reçu votre commande #${order.id}.

Produits :
${items}

Total : ${order.total_price} DH

Adresse : ${order.address}

Merci pour votre confiance !`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(
      whatsappMessage
    )}`;
  };

  // STATISTICS
  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const totalOrderValue = orders.reduce(
    (total, order) =>
      total + Number(order.total_price || 0),
    0
  );

  return (

    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>FASHION STORE</h2>

        <p className="sidebar-title">ADMIN PANEL</p>

        <nav>

          <a href="#dashboard" className="active">
            📊 Dashboard
          </a>

          <a href="#products">
            👗 Products
          </a>

          <a href="#orders">
            📦 Orders
          </a>

          <a href="#settings">
            ⚙️ Settings
          </a>

        </nav>

        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>

      </aside>

      {/* MAIN */}
      <main className="dashboard-content" id="dashboard">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your store management</p>
          </div>

          <div className="admin-profile">
            👤 <strong>{admin?.username || "Admin"}</strong>
          </div>

        </header>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <span>👗</span>
            <h3>Total Products</h3>
            <p>{products.length}</p>
          </div>

          <div className="stat-card">
            <span>📦</span>
            <h3>Total Orders</h3>
            <p>{orders.length}</p>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <h3>Pending Orders</h3>
            <p>{pendingOrders}</p>
          </div>

          <div className="stat-card">
            <span>💰</span>
            <h3>Total Order Value</h3>
            <p>{totalOrderValue.toFixed(2)} DH</p>
          </div>

        </section>

        {/* PRODUCT FORM */}
        <section className="product-management" id="products">

          <h2>
            {editingId !== null
              ? "Modifier un produit"
              : "Ajouter un produit"}
          </h2>

          <form
            id="product-form"
            className="product-form"
            onSubmit={handleSaveProduct}
          >

            <input
              type="text"
              placeholder="Nom du produit"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <textarea
              placeholder="Description du produit"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              type="number"
              placeholder="Prix en DH"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            {/* IMAGE UPLOAD */}
            <div className="image-upload-field">

              <label htmlFor="product-image">
                Choisir une image :
              </label>

              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

            </div>

            {/* IMAGE PREVIEW */}
            {imagePreview && (

              <div className="image-preview-container">

                <p>Aperçu de l'image :</p>

                <img
                  src={imagePreview}
                  alt="Preview"
                  className="product-image-preview"
                />

              </div>

            )}

            <input
              type="text"
              placeholder="Catégorie"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Tailles (S,M,L,XL)"
              value={size}
              onChange={(e) => setSize(e.target.value)}
            />

            <input
              type="text"
              placeholder="Couleur"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />

            <input
              type="number"
              placeholder="Stock"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />

            <button type="submit" disabled={saving}>

              {saving
                ? "Enregistrement..."
                : editingId !== null
                  ? "Enregistrer les modifications"
                  : "+ Ajouter le produit"}

            </button>

            {editingId !== null && (

              <button
                type="button"
                className="cancel-edit-btn"
                onClick={handleCancelEdit}
              >
                Annuler
              </button>

            )}

          </form>

          {message && (
            <p className="admin-message">
              {message}
            </p>
          )}

        </section>

        {/* PRODUCTS LIST */}
        <section className="products-management">

          <h2>Liste des produits</h2>

          {loading && <p>Chargement...</p>}

          {!loading && (

            <div className="admin-products-grid">

              {products.map((product) => (

                <div
                  className="admin-product-card"
                  key={product.id}
                >

                  {product.image ? (

                    <img
                      src={product.image}
                      alt={product.name}
                    />

                  ) : (

                    <div className="admin-product-placeholder">
                      👗
                    </div>

                  )}

                  <h3>{product.name}</h3>

                  <p>{product.category}</p>

                  <strong>{product.price} DH</strong>

                  <p>Stock : {product.stock}</p>

                  <button
                    type="button"
                    className="edit-product-btn"
                    onClick={() => handleEditProduct(product)}
                  >
                    Modifier
                  </button>

                  <button
                    type="button"
                    className="delete-product-btn"
                    onClick={() => handleDeleteProduct(product.id)}
                  >
                    Supprimer
                  </button>

                </div>

              ))}

              {products.length === 0 && (
                <p>Aucun produit disponible.</p>
              )}

            </div>

          )}

        </section>

        {/* ORDERS MANAGEMENT */}
        <section className="orders-section" id="orders">

          <div className="orders-header">

            <h2>Gestion des commandes</h2>

            <button
              type="button"
              onClick={loadOrders}
              className="refresh-orders-btn"
            >
              Actualiser
            </button>

          </div>

          {ordersMessage && (
            <p className="orders-message">
              {ordersMessage}
            </p>
          )}

          {ordersLoading && (
            <p>Chargement des commandes...</p>
          )}

          {!ordersLoading && orders.length === 0 && (
            <p className="no-orders">
              Aucune commande enregistrée.
            </p>
          )}

          {!ordersLoading && orders.map((order) => (

            <article className="order-card" key={order.id}>

              <div className="order-top">

                <div>
                  <h3>Commande #{order.id}</h3>
                  <p>{order.created_at}</p>
                </div>

                <strong>
                  {Number(order.total_price).toFixed(2)} DH
                </strong>

              </div>

              <div className="order-customer">

                <p>
                  <b>Client :</b> {order.customer_name}
                </p>

                <p>
                  <b>Téléphone :</b> {order.phone}
                </p>

                <p>
                  <b>Adresse :</b> {order.address}
                </p>

                <p>
                  <b>Paiement :</b> {order.payment_method}
                </p>

              </div>

              <div className="order-items">

                <h4>Produits commandés</h4>

                {(order.items || []).map((item) => (

                  <div
                    className="order-item"
                    key={item.id}
                  >

                    {item.product_image && (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                      />
                    )}

                    <div>

                      <strong>
                        {item.product_name || "Produit supprimé"}
                      </strong>

                      <p>Quantité : {item.quantity}</p>

                      <p>
                        Prix unitaire : {item.unit_price} DH
                      </p>

                      <p>
                        Taille : {item.size || "Non précisée"}
                      </p>

                      <p>
                        Couleur : {item.color || "Non précisée"}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

              {/* ORDER STATUS */}
              <div className="order-status">

                <label>Statut de la commande :</label>

                <select
                  value={order.status}
                  disabled={updatingOrderId === Number(order.id)}
                  onChange={(e) =>
                    handleUpdateOrder(order.id, e.target.value)
                  }
                >

                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="preparing">Preparing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>

                </select>

                {updatingOrderId === Number(order.id) && (
                  <span>Enregistrement...</span>
                )}

              </div>

              {/* WHATSAPP */}
              {getOrderWhatsAppLink(order) ? (

                <a
                  href={getOrderWhatsAppLink(order)}
                  target="_blank"
                  rel="noreferrer"
                  className="order-whatsapp-btn"
                >
                  💬 Contacter le client via WhatsApp
                </a>

              ) : (

                <p className="invalid-phone">
                  Numéro WhatsApp invalide.
                </p>

              )}

            </article>

          ))}

        </section>

      </main>

    </div>

  );
}

export default AdminDashboard;