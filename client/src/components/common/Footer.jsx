import React from 'react';
import { Shield, MapPin, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand & Mission */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-vit-navy border border-slate-700 flex items-center justify-center text-amber-400">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-white tracking-tight">
                VIT Lost &amp; Found
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A privacy-first way to report, match and claim lost items on campus.
            </p>
            <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs border border-slate-700">
              <Lock className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              <span>Campus Privacy Shield Enabled</span>
            </div>
          </div>

          {/* Campus Recovery Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Recovery Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/search" className="hover:text-white transition-colors">
                  Search All Items
                </Link>
              </li>
              <li>
                <Link to="/report-lost" className="hover:text-white transition-colors">
                  File a Lost Report
                </Link>
              </li>
              <li>
                <Link to="/report-found" className="hover:text-white transition-colors">
                  Hand In Found Item
                </Link>
              </li>
              <li>
                <Link to="/activity" className="hover:text-white transition-colors">
                  Track Recovery Status
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus Security Directory */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Where to hand items in
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Central Security Office, Main Gate, VIT Vellore</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>SJT Ground Floor Security Post</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Technology Tower (TT) Helpdesk</span>
              </li>
            </ul>
          </div>

          {/* Project note */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              About this site
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              This is a student project with sample data. It is not run by, or affiliated with,
              Vellore Institute of Technology. For a real lost item, contact campus security.
            </p>
          </div>

        </div>

        {/* Subfooter */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>
            Campus Lost &amp; Found, a student project
          </p>
        </div>
      </div>
    </footer>
  );
}
