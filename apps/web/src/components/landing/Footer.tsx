export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t-2 border-slate-100 pt-16 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-xl font-extrabold text-primary mb-4">Equivly</h3>
            <p className="text-slate-500 font-medium text-sm">
              Save thousands on your degree with verified community college transfer credits.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-800 mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-primary">How it Works</a></li>
              <li><a href="#" className="hover:text-primary">Benefits</a></li>
              <li><a href="#" className="hover:text-primary">Pricing</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-800 mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-primary">About Us</a></li>
              <li><a href="#" className="hover:text-primary">Contact</a></li>
              <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="text-center text-xs text-slate-400 font-bold border-t border-slate-200 pt-8">
          © {new Date().getFullYear()} Equivly Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
