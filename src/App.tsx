import React from 'react';
import { AppShell } from './components/AppShell';
import { OpeningCover } from './components/OpeningCover';
import { EcosystemProvider, useEcosystem } from './context/EcosystemContext';
import { BlueprintBuilderView } from './views/BlueprintBuilderView';
import { BlueprintsView } from './views/BlueprintsView';
import { ExploreView } from './views/ExploreView';
import { HomeView } from './views/HomeView';
import { MyDevicesView } from './views/MyDevicesView';
import { ProfileView } from './views/ProfileView';

function MainApplication() {
  const { hasEnteredApp, enterApp, route } = useEcosystem();

  if (!hasEnteredApp) {
    return <OpeningCover onEnter={enterApp} />;
  }

  return (
    <AppShell>
      {route === 'home' && <HomeView />}
      {route === 'explore' && <ExploreView />}
      {route === 'devices' && <MyDevicesView />}
      {route === 'blueprints' && <BlueprintsView />}
      {route === 'builder' && <BlueprintBuilderView />}
      {route === 'profile' && <ProfileView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <EcosystemProvider>
      <MainApplication />
    </EcosystemProvider>
  );
}
