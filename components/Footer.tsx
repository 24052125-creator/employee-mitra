
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-800">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white">
            {/* <div>
                <h3 className="text-xl font-bold mb-4">Employee Mitra</h3>
                <p className="text-gray-400 text-sm">
                    Empowering enterprises with intelligent agentic assistance.
                </p>
            </div> */}
            {/* <div>
                 <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                 <ul className="space-y-2 text-sm text-gray-300">
                     <li><Link href="#" className="hover:text-white">Home</Link></li>
                     <li><Link href="#" className="hover:text-white">About Us</Link></li>
                     <li><Link href="#" className="hover:text-white">How It Works</Link></li>
                     <li><Link href="#" className="hover:text-white">Contact Support</Link></li>
                 </ul>
            </div> */}
            {/* <div>
                <h4 className="text-lg font-semibold mb-4">Contact</h4>
                 <p className="text-gray-400 text-sm">
                    123 Innovation Drive<br/>
                    Tech City, TC 90210<br/>
                    Email: support@employeemitra.com
                </p>
            </div> */}
        </div>
        <div className="mt-8 border-t border-gray-700 pt-8 md:flex md:items-center md:justify-between">
          <div className="flex space-x-6 md:order-2">
            {/* Social icons could go here */}
          </div>
          <p className="mt-8 text-base text-gray-400 md:mt-0 md:order-1">
            &copy; 2026 Employee Mitra, Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
