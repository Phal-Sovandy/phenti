import { assetUrl } from '../../lib/utils.js';
import { selectPanelOpen, useMapStore } from '../../store/useMapStore.js';
import CategoryFilter from './CategoryFilter.jsx';
import SearchBox from './SearchBox.jsx';
import styles from './Header.module.css';

export default function Header() {
  const panelOpen = useMapStore(selectPanelOpen);
  return (
    <header className={styles.header} data-panel-open={panelOpen || undefined}>
      <div className={styles.brand}>
        <img src={assetUrl('logo.svg')} alt="" width="84" height="60" />
        <div>
          <p className="khmer-title" lang="km">
            ផែនទី
          </p>
          <h1>PhenTi</h1>
        </div>
      </div>
      <div className={styles.tools}>
        <SearchBox />
        <CategoryFilter />
      </div>
    </header>
  );
}
