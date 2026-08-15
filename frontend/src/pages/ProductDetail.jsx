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
  const [paying, setPaying] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');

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

  const handleBuy = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setPaying(true);
    try {
      const { data } = await api.post('/orders/create', { productId: id });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Organize Pixels',
        description: data.productTitle,
        order_id: data.razorpayOrderId,
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: '#ffffff' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/orders/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setDownloadUrl(verifyRes.data.fileUrl);
            alert('Payment successful! Your download is ready.');
          } catch (err) {
            alert(err.response?.data?.message || 'Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      alert(error.response?.data?.message || 'Could not start payment');
    } finally {
      setPaying(false);
    }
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
          <p style={styles.price}>&#8377;{product.price}</p>

          {downloadUrl ? (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...styles.btn, textAlign: 'center', display: 'block' }}
            >
              Download Your File
            </a>
          ) : (
            <button style={styles.btn} onClick={handleBuy} disabled={paying}>
              {paying ? 'Processing...' : 'Buy Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: '1100px', margin: '0 auto', padding: '3rem 2rem' },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
    alignItems: 'start',
  },
  image: { width: '100%', borderRadius: '12px', objectFit: 'cover' },
  info: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  category: {
    fontSize: '0.8rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  title: { fontSize: '2rem', fontWeight: '800', lineHeight: '1.2' },
  description: { color: '#aaa', lineHeight: '1.8', fontSize: '1rem' },
  price: { fontSize: '2rem', fontWeight: '700' },
  btn: {
    padding: '1rem 2rem',
    backgroundColor: '#fff',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    textDecoration: 'none',
  },
  loading: { textAlign: 'center', color: '#888', marginTop: '4rem' },
};

export default ProductDetail;