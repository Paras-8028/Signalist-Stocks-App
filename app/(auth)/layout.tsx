export default function AuthRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col justify-center">
            {children}
        </div>
    );
}
