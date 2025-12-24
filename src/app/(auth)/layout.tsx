/**
 * Auth layout without navigation
 * Story: 1-3-core-layout-components
 * AC: Auth pages have centered content layout with no navigation
 */

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
