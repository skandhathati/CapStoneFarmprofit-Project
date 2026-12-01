import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary-800 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <Sprout className="w-5 h-5" /> FarmProfit
            </div>
            <p className="text-primary-200 text-sm">
              AI-Based Agricultural Profitability Prediction and Decision Support System.
              Helping farmers make data-driven decisions.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-1 text-primary-200 text-sm">
              <li><a href="/" className="hover:text-white">Home</a></li>
              <li><a href="/about" className="hover:text-white">About</a></li>
              <li><a href="/login" className="hover:text-white">Login</a></li>
              <li><a href="/register" className="hover:text-white">Register</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <p className="text-primary-200 text-sm">
              Email: support@farmprofit.com<br />
              Built with React, FastAPI & Scikit-learn
            </p>
          </div>
        </div>
        <div className="border-t border-primary-600 mt-6 pt-4 text-center text-primary-300 text-sm">
          &copy; {new Date().getFullYear()} FarmProfit. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
