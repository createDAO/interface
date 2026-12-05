import React from 'react';
import WalletProvider from '../wallet/WalletProvider';
import CreateDaoForm from './CreateDaoForm';

// The wallet part of /create, loaded in the browser only by pages/create.tsx.
export default function CreateDaoApp() {
  return (
    <WalletProvider>
      <CreateDaoForm />
    </WalletProvider>
  );
}
