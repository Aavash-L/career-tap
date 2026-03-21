import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — Career Tap',
  description: 'Terms and conditions for using Career Tap.',
};

export default function TermsPage() {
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

        <h1 className="text-4xl font-extrabold mb-2">Terms of Service</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-12">Last updated: {lastUpdated}</p>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8 text-gray-700 dark:text-gray-300">

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">1. Acceptance of Terms</h2>
            <p>
              By creating an account or using Career Tap (&quot;the Service&quot;), you agree to be bound by
              these Terms of Service. If you do not agree to these terms, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">2. Description of Service</h2>
            <p>
              Career Tap is a digital networking card platform that allows students and professionals to
              create a shareable profile page with a QR code for use at career fairs and networking events.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">3. Account Responsibilities</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>You must be at least 13 years old to create an account.</li>
              <li>You are responsible for maintaining the confidentiality of your password.</li>
              <li>You are responsible for all activity that occurs under your account.</li>
              <li>You must provide accurate information in your profile. Impersonation of others is prohibited.</li>
              <li>You may only create one account per person.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">4. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Post false, misleading, or fraudulent information in your profile</li>
              <li>Upload content that violates intellectual property rights</li>
              <li>Use the Service for spam, harassment, or unsolicited communications</li>
              <li>Attempt to gain unauthorized access to other accounts or the platform infrastructure</li>
              <li>Scrape, crawl, or systematically harvest user data from the platform</li>
              <li>Use the Service for any illegal purpose</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">5. Content Ownership</h2>
            <p>
              You retain ownership of all content you upload to Career Tap (profile pictures, resumes, bio text).
              By uploading content, you grant Career Tap a limited, non-exclusive license to display that
              content as part of your public profile page and the operation of the Service.
            </p>
            <p className="mt-3">
              We do not claim ownership of your personal information or uploaded files.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">6. Public Profiles</h2>
            <p>
              Your Career Tap profile is publicly visible by default. By creating a profile, you consent
              to your profile information being accessible to anyone with your profile URL or QR code.
              You are responsible for the accuracy and appropriateness of content in your public profile.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">7. Account Termination</h2>
            <p>
              You may delete your account at any time by contacting us. We reserve the right to suspend or
              terminate accounts that violate these Terms of Service, without prior notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">8. Disclaimer of Warranties</h2>
            <p>
              Career Tap is provided &quot;as is&quot; without warranty of any kind. We do not guarantee that the
              Service will be uninterrupted, error-free, or that it will meet your specific requirements.
              Use of the Service is at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">9. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, Career Tap shall not be liable for any indirect,
              incidental, special, consequential, or punitive damages resulting from your use of the Service,
              including but not limited to loss of data, loss of opportunities, or reputational harm.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">10. Changes to Terms</h2>
            <p>
              We may update these Terms of Service at any time. Continued use of the Service after changes
              are posted constitutes your acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">11. Contact</h2>
            <p>
              Questions about these Terms? Contact us at{' '}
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
