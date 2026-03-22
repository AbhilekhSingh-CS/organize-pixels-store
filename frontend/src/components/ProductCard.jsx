import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  return (
    <div style={styles.card} onClick={() => navigate(`/product/${product._id}`)}>
      <img src={product.imageUrl} alt={product.title} style={styles.image} />
      <div style={styles.info}>
        <span style={styles.category}>{product.category}</span>
        <h3 style={styles.title}>{product.title}</h3>
        <p style={styles.price}>₹{product.price}</p>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: '#111',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #222',
    cursor: 'pointer',
    transition: 'transform 0.2s, border-color 0.2s',
  },
  image: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
  },
  info: {
    padding: '1rem',
  },
  category: {
    fontSize: '0.75rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  title: {
    fontSize: '1rem',
    fontWeight: '600',
    margin: '0.4rem 0',
    color: '#fff',
  },
  price: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
  },
};

export default ProductCard;