import MapStage from './components/MapStage.jsx';
import Suggest from './components/Suggest.jsx';
import Welcome from './components/Welcome.jsx';
import Header from './components/controls/Header.jsx';
import PlaceRail from './components/controls/PlaceRail.jsx';
import ZoomControls from './components/controls/ZoomControls.jsx';
import SidePanel from './components/panel/SidePanel.jsx';
import { SUGGESTIONS_ON } from './data/suggestions.js';
import { useCameraFollowsSelection } from './hooks/useCameraFollowsSelection.js';
import { useHashSync } from './hooks/useHashSync.js';
import { useSavedSync } from './hooks/useSavedSync.js';

export default function App() {
  useHashSync();
  useSavedSync();
  useCameraFollowsSelection();

  return (
    <>
      <MapStage />
      <Header />
      <ZoomControls />
      <PlaceRail />
      <SidePanel />
      {SUGGESTIONS_ON && <Suggest />}
      <Welcome />
    </>
  );
}
