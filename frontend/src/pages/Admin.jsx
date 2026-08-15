import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  title: '',
  description: '',
  price: '',
  category: 'preset',
  imageUrl: '',
  fileUrl: '',
};

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (user === undefined) return;
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchProducts();
  }, [user]);

  if (user === null)
    return (
      <p style={{ color: '#888', textAlign: 'center', marginTop: '4rem' }}>
        Checking access...
      </p>
    );
  if (!user || user.role !== 'admin') return null;

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm({ ...form, imageUrl: res.data.imageUrl });
      alert('Image uploaded successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId && !payload.fileUrl) delete payload.fileUrl;

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        alert('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        alert('Product created successfully!');
      }
      resetForm();
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.error || 'Something went wrong');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl,
      fileUrl: product.fileUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      if (editingId === id) resetForm();
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Admin Panel</h1>

      <div style={styles.card}>
        <h2 style={styles.subheading}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>
        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Product Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            style={{ ...styles.input, height: '100px', resize: 'vertical' }}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <input
            style={styles.input}
            type="number"
            placeholder="Price (INR)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <select
            style={styles.input}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="preset">Preset</option>
            <option value="pack">Pack</option>
            <option value="course">Course</option>
          </select>

          <div style={styles.uploadRow}>
            <input
              style={{ ...styles.input, marginBottom: 0, flex: 1 }}
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
            <button
              type="button"
              style={styles.uploadBtn}
              onClick={handleImageUpload}
              disabled={uploading || !imageFile}
            >
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
          </div>

          {form.imageUrl && (
            <img src={form.imageUrl} alt="preview" style={styles.preview} />
          )}

          <input
            style={styles.input}
            type="text"
            placeholder={
              editingId
                ? 'File URL (leave blank to keep existing)'
                : 'File URL (Google Drive / Cloudinary link)'
            }
            value={form.fileUrl}
            onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
            required={!editingId}
          />

          <button style={styles.btn} type="submit">
            {editingId ? 'Update Product' : 'Create Product'}
          </button>

          {editingId && (
            <button type="button" style={styles.cancelBtn} onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div style={styles.card}>
        <h2 style={styles.subheading}>All Products ({products.length})</h2>
        {loading ? (
          <p style={styles.muted}>Loading...</p>
        ) : products.length === 0 ? (
          <p style={styles.muted}>No products yet.</p>
        ) : (
          products.map((p) => (
            <div key={p._id} style={styles.productRow}>
              <img src={p.imageUrl} alt={p.title} style={styles.thumb} />
              <div style={styles.productInfo}>
                <p style={styles.productTitle}>{p.title}</p>
                <p style={styles.muted}>
                  &#8377;{p.price} &middot; {p.category}
                </p>
              </div>
              <button style={styles.editBtn} onClick={() => handleEdit(p)}>
                Edit
              </button>
              <button
                style={styles.deleteBtn}
                onClick={() => handleDelete(p._id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
  },
  heading: {
    fontSize: '2rem',
    fontWeight: '800',
    marginBottom: '2rem',
  },
  subheading: {
    fontSize: '1.2rem',
    fontWeight: '700',
    marginBottom: '1.5rem',
  },
  card: {
    backgroundColor: '#111',
    border: '1px solid #222',
    borderRadius: '16px',
    padding: '2rem',
    marginBottom: '2rem',
  },
  input: {
    width: '100%',
    padding: '0.8rem 1rem',
    marginBottom: '1rem',
    backgroundColor: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '0.95rem',
    display: 'block',
  },
  uploadRow: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  uploadBtn: {
    padding: '0.8rem 1.2rem',
    backgroundColor: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontSize: '0.9rem',
  },
  preview: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  btn: {
    width: '100%',
    padding: '0.85rem',
    backgroundColor: '#fff',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
  },
  cancelBtn: {
    width: '100%',
    padding: '0.85rem',
    backgroundColor: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '0.75rem',
  },
  productRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 0',
    borderBottom: '1px solid #222',
  },
  thumb: {
    width: '60px',
    height: '60px',
    objectFit: 'cover',
    borderRadius: '8px',
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontWeight: '600',
    fontSize: '0.95rem',
  },
  muted: {
    color: '#888',
    fontSize: '0.85rem',
    marginTop: '2px',
  },
  editBtn: {
    padding: '0.4rem 0.9rem',
    backgroundColor: 'transparent',
    color: '#4a9eff',
    border: '1px solid #4a9eff',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    marginRight: '0.5rem',
  },
  deleteBtn: {
    padding: '0.4rem 0.9rem',
    backgroundColor: 'transparent',
    color: '#ff4444',
    border: '1px solid #ff4444',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
};

export default Admin;