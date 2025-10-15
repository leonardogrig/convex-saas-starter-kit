import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen p-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-sm hover:underline">
            ← Back to home
          </Link>
        </div>

        <h1 className="text-4xl font-heading mb-8">Terms of Service</h1>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-heading mb-4">Agreement to Terms</h2>
            <p className="text-foreground/80">
              By accessing and using this service, you accept and agree to be bound by the
              terms and provision of this agreement.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Use License</h2>
            <p className="text-foreground/80">
              Permission is granted to temporarily access the service for personal,
              non-commercial transitory viewing only.
            </p>
            <p className="text-foreground/80 mt-4">This is the grant of a license, not a transfer of title, and under this license you may not:</p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose</li>
              <li>Attempt to decompile or reverse engineer any software</li>
              <li>Remove any copyright or proprietary notations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">User Account</h2>
            <p className="text-foreground/80">
              You are responsible for maintaining the confidentiality of your account and
              password. You agree to accept responsibility for all activities that occur
              under your account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Payment Terms</h2>
            <p className="text-foreground/80">
              Subscription fees are charged in advance on a recurring basis. You agree to
              provide current, complete, and accurate payment information. All payments are
              processed securely through Stripe.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Cancellation</h2>
            <p className="text-foreground/80">
              You may cancel your subscription at any time through your account settings.
              Upon cancellation, you will retain access until the end of your current
              billing period.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Disclaimer</h2>
            <p className="text-foreground/80">
              The materials on our service are provided on an &apos;as is&apos; basis. We make
              no warranties, expressed or implied, and hereby disclaim and negate all other
              warranties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Limitations</h2>
            <p className="text-foreground/80">
              In no event shall we or our suppliers be liable for any damages arising out
              of the use or inability to use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-heading mb-4">Governing Law</h2>
            <p className="text-foreground/80">
              These terms and conditions are governed by and construed in accordance with
              applicable laws.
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
