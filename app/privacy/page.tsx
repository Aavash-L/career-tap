import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Career Tap',
  description: 'How Career Tap collects, uses, and protects your information.',
};

export default function PrivacyPage() {
  const lastUpdated = 'March 20, 2026';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-10">
          <Link
            href="/"
            className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline"
          >
            ← Back to Career Tap
          </Link>
        </div>

        <h1 className="text-4xl font-extrabold mb-2">Privacy Policy</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-12">Last updated: {lastUpdated}</p>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8 text-gray-700 dark:text-gray-300">

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">1. Overview</h2>
            <p>
              Career Tap (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is a digital networking card platform that helps students
              share their professional identity at career fairs and networking events. This Privacy Policy
              explains what information we collect, how we use it, and your rights regarding your data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">2. Information We Collect</h2>
            <p className="mb-3"><strong>Information you provide:</strong></p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Name, email address, and password (for account creation)</li>
              <li>Profile information: school, major, graduation year, bio, phone number, LinkedIn URL</li>
              <li>Profile picture (uploaded by you)</li>
              <li>Resume/CV (uploaded as a PDF)</li>
              <li>Username (publicly visible in your profile URL)</li>
            </ul>
            <p className="mt-3 mb-3"><strong>Information collected automatically:</strong></p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Profile view counts and timestamps (when others view your profile)</li>
              <li>Link click counts (when visitors click your links)</li>
              <li>Basic usage analytics via Firebase Analytics (page views, sign-up events)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide and maintain your digital networking card</li>
              <li>To generate your public profile page and QR code</li>
              <li>To show you analytics about your profile (views and link clicks)</li>
              <li>To authenticate you and secure your account</li>
              <li>To send transactional emails (e.g. password reset)</li>
              <li>To improve the platform based on aggregated, anonymized usage data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">4. Public Profile Data</h2>
            <p>
              Your profile page at <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm">career-tap.vercel.app/profile/[username]</code> is
              publicly accessible by default. This includes your name, photo, school, major, bio, and
              any contact links you choose to add. <strong>Do not include sensitive personal information in your bio
              or public fields.</strong>
            </p>
            <p className="mt-3">
              You may delete your account at any time, which removes your public profile.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">5. Data Storage & Security</h2>
            <p>
              Your data is stored securely using Google Firebase (Firestore database and Cloud Storage),
              which provides industry-standard encryption at rest and in transit. Profile pictures and
              resumes are stored in Firebase Storage. We use Firebase Authentication for secure login.
            </p>
            <p className="mt-3">
              We do not sell your personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">6. Cookies & Local Storage</h2>
            <p>
              We use browser local storage to throttle profile view counts (preventing the same visitor
              from counting multiple times in a short window). We do not use advertising cookies or
              third-party tracking cookies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">7. Third-Party Services</h2>
            <p>Career Tap uses the following third-party services:</p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li><strong>Google Firebase</strong> — authentication, database, file storage, and analytics</li>
              <li><strong>Vercel</strong> — hosting and deployment</li>
            </ul>
            <p className="mt-3">
              These services have their own privacy policies. We encourage you to review them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">8. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li>Access and edit your profile data at any time via the dashboard</li>
              <li>Delete your account and all associated data</li>
              <li>Request a copy of your data</li>
              <li>Opt out of non-essential analytics (contact us)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">9. Children&apos;s Privacy</h2>
            <p>
              Career Tap is intended for users 13 years of age and older. We do not knowingly collect
              personal information from children under 13. If you believe a child under 13 has created
              an account, please contact us and we will delete the account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify users of significant
              changes by updating the &quot;last updated&quot; date at the top of this page.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">11. Contact</h2>
            <p>
              If you have questions about this Privacy Policy or your data, please contact us at{' '}
              <a href="mailto:support@career-tap.app" className="text-purple-600 dark:text-purple-400 hover:underline">
                support@career-tap.app
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
