/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NatifProvider, useNatif } from './context/NatifContext';
import { AdminPage } from './pages/AdminPage';
import { ApartmentDetailPage } from './pages/ApartmentDetailPage';
import { HomePage } from './pages/HomePage';

function NatifRouter() {
  const { route } = useNatif();

  if (route === 'admin') {
    return <AdminPage />;
  }
  if (route === 'detail') {
    return <ApartmentDetailPage />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <NatifProvider>
      <NatifRouter />
    </NatifProvider>
  );
}
