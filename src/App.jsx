import { useSmoothScroll } from "./hooks/useSmoothScroll.js";

import SiteHeader from "./components/SiteHeader/SiteHeader.jsx";
import IntroScene from "./sections/IntroScene/IntroScene.jsx";
import BackgroundStage from "./components/BackgroundStage/BackgroundStage.jsx";
import ManifestScene from "./sections/ManifestScene/ManifestScene.jsx";
import OutroScene from "./sections/OutroScene/OutroScene.jsx";

function App() {
  useSmoothScroll();

  return (
    <>
      <BackgroundStage />
      <SiteHeader />
      <main>
        <IntroScene />
        <ManifestScene />
        <OutroScene />
      </main>
    </>
  );
}

export default App;
