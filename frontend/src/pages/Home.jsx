import { useState, useEffect } from 'react';
import api from '../api';
import ProductCard from '../components/ProductCard';

const categories = ['all', 'preset', 'pack', 'course'];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [activeCategory]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = activeCategory !== 'all' ? { category: activeCategory } : {};
      const res = await api.get('/products', { params });
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Organize Pixels Store</h1>
        <p style={styles.heroSub}>Professional presets, packs and courses for video editors</p>
      </div>

      <div style={styles.filters}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              ...styles.filterBtn,
              ...(activeCategory === cat ? styles.filterBtnActive : {}),
            }}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={styles.loading}>Loading...</p>
      ) : products.length === 0 ? (
        <p style={styles.loading}>No products found.</p>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  hero: {
    textAlign: 'center',
    padding: '4rem 0 3rem',
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: '800',
    letterSpacing: '-1px',
    marginBottom: '1rem',
  },
  heroSub: {
    fontSize: '1.1rem',
    color: '#888',
  },
  filters: {
    display: 'flex',
    gap: '0.8rem',
    marginBottom: '2rem',
    justifyContent: 'center',
  },
  filterBtn: {
    padding: '0.5rem 1.2rem',
    borderRadius: '20px',
    border: '1px solid #333',
    backgroundColor: 'transparent',
    color: '#aaa',
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  filterBtnActive: {
    backgroundColor: '#fff',
    color: '#000',
    border: '1px solid #fff',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  loading: {
    textAlign: 'center',
    color: '#888',
    marginTop: '4rem',
  },
};

export default Home;