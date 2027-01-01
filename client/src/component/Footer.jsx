const Footer = () => {
  return (
    <footer className="bg-[#171717] px-6 py-14 text-white md:px-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-12">
        
        {/* Left Side - Logo + Contact */}
        <div className="flex flex-col items-start">
          {/* Logo */}
          <div className="mb-8">
            <div className="text-center leading-none">
              <div className="text-[32px] font-serif tracking-tight text-white">
                argan
              </div>
              <div className="flex items-center justify-center -mt-1">
                <span className="text-[28px] font-serif tracking-tight text-white">de</span>
                <span className="mx-1 text-2xl">🌳</span>
                <span className="text-[28px] font-serif tracking-tight text-white">luxe</span>
              </div>
              <div className="flex items-center justify-center mt-1">
                <div className="h-px w-8 bg-white"></div>
                <span className="mx-2 text-[10px] tracking-[3px] font-medium text-white uppercase">
                  PROFESSIONAL
                </span>
                <div className="h-px w-8 bg-white"></div>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-1 text-[14px] text-neutral-300">
            <p>sales@argandeluxe.com.pk</p>
            <p>+92 320 4645900 (10AM to 7PM)</p>
          </div>
        </div>

        {/* Right Side - Links */}
        <div className="flex gap-16 md:gap-24">
          
          {/* Shop Column */}
          <div>
            <h3 className="mb-4 text-[15px] font-semibold text-white">Shop</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-300">
              <li><a href="/products" className="hover:text-white">All</a></li>
              <li><a href="/collections" className="hover:text-white">Collections</a></li>
              <li><a href="/products" className="hover:text-white">Argan</a></li>
              <li><a href="/products" className="hover:text-white">Keratin</a></li>
              <li><a href="/products" className="hover:text-white">Macadamia</a></li>
            </ul>
          </div>

          {/* Support Column */}
          <div>
            <h3 className="mb-4 text-[15px] font-semibold text-white">Support</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-300">
              <li><a href="#" className="hover:text-white">About Us</a></li>
              <li><a href="#" className="hover:text-white">Contact</a></li>
              <li><a href="#" className="hover:text-white">Track your Order</a></li>
              <li><a href="#" className="hover:text-white">Refund Policy</a></li>
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms Of Services</a></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;