import CardsView from './components/CardsView.jsx';
import MapStage from './components/MapStage.jsx';
import Suggest from './components/Suggest.jsx';
import Welcome from './components/Welcome.jsx';
import Header from './components/controls/Header.jsx';
import PlaceRail from './components/controls/PlaceRail.jsx';
import ViewSwitch from './components/controls/ViewSwitch.jsx';
import ZoomControls from './components/controls/ZoomControls.jsx';
import SidePanel from './components/panel/SidePanel.jsx';
import { SUGGESTIONS_ON } from './data/suggestions.js';
import { useCameraFollowsSelection } from './hooks/useCameraFollowsSelection.js';
import { useHashSync } from './hooks/useHashSync.js';
import { useSavedSync } from './hooks/useSavedSync.js';
import { useMapStore } from './store/useMapStore.js';

export default function App() {
  useHashSync();
  useSavedSync();
  useCameraFollowsSelection();

  const onMap = useMapStore((state) => state.view === 'map');

  return (
    <>
      <MapStage />
      {!onMap && <CardsView />}
      <Header />
      <ZoomControls />
      <ViewSwitch />
      {onMap && <PlaceRail />}
      <SidePanel />
      {SUGGESTIONS_ON && <Suggest />}
      <Welcome />
    </>
  );
}
