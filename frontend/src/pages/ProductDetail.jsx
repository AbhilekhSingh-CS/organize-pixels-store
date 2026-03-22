import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleBuy = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    alert('Payment integration coming soon!');
  };

  if (loading) return <p style={styles.loading}>Loading...</p>;
  if (!product) return <p style={styles.loading}>Product not found.</p>;

  return (
    <div style={styles.container}>
      <div style={styles.grid}>
        <img src={product.imageUrl} alt={product.title} style={styles.image} />
        <div style={styles.info}>
          <span style={styles.category}>{product.category}</span>
          <h1 style={styles.title}>{product.title}</h1>
          <p style={styles.description}>{product.description}</p>
          <p style={styles.price}>₹{product.price}</p>
          <button style={styles.btn} onClick={handleBuy}>
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '3rem 2rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
    alignItems: 'start',
  },
  image: {
    width: '100%',
    borderRadius: '12px',
    objectFit: 'cover',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  category: {
    fontSize: '0.8rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    lineHeight: '1.2',
  },
  description: {
    color: '#aaa',
    lineHeight: '1.8',
    fontSize: '1rem',
  },
  price: {
    fontSize: '2rem',
    fontWeight: '700',
  },
  btn: {
    padding: '1rem 2rem',
    backgroundColor: '#fff',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
  },
  loading: {
    textAlign: 'center',
    color: '#888',
    marginTop: '4rem',
  },
};

export default ProductDetail;