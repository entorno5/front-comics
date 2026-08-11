import { useState } from 'react';
import PageNav from '../components/PageNav/PageNav';
import CollectionsPanel from '../components/admin/CollectionsPanel';
import ComicsPanel from '../components/admin/ComicsPanel';
import styles from './Admin.module.css';

function Admin() {
  const [tab, setTab] = useState('collections');

  return (
    <div className={styles.page}>
      <PageNav active="admin" />

      <section className={styles.hero}>
        <h1 className={styles.title}>Gestión</h1>
        <p className={styles.subtitle}>Mantenimiento del catálogo de colecciones y cómics</p>
      </section>

      <main className={styles.main}>
        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'collections'}
            className={`${styles.tab} ${tab === 'collections' ? styles.tabActive : ''}`}
            onClick={() => setTab('collections')}
          >
            Colecciones
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'comics'}
            className={`${styles.tab} ${tab === 'comics' ? styles.tabActive : ''}`}
            onClick={() => setTab('comics')}
          >
            Cómics
          </button>
        </div>

        {tab === 'collections' ? <CollectionsPanel /> : <ComicsPanel />}
      </main>
    </div>
  );
}

export default Admin;
