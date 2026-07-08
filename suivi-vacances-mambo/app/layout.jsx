export const metadata = {
  title: 'Suivi vacances - LE MAMBO',
  description: 'Suivi service, espèces, CB et produits manquants'
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
