import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="p-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-sm hover:underline">
            ← Back to home
          </Link>
        </div>

        <h1 className="text-4xl font-heading mb-8">Privacy Policy</h1>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-heading mb-4">Introduction</h2>
            <p className="text-foreground/80">
              This Privacy Policy describes how we collect, use, and protect your personal
              information when you use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Information We Collect</h2>
            <p className="text-foreground/80">
              We collect information that you provide directly to us, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Account information (name, email address)</li>
              <li>Profile information (profile picture)</li>
              <li>Payment information (processed securely through Stripe)</li>
              <li>Usage data and analytics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">How We Use Your Information</h2>
            <p className="text-foreground/80">
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Provide and maintain our service</li>
              <li>Process your payments</li>
              <li>Send you updates and notifications</li>
              <li>Improve our service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Data Security</h2>
            <p className="text-foreground/80">
              We implement appropriate security measures to protect your personal information
              from unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Contact Us</h2>
            <p className="text-foreground/80">
              If you have any questions about this Privacy Policy, please contact us.
            </p>
          </section>

          <p className="text-sm text-foreground/60 mt-8">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
