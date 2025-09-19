import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-primary text-primary-foreground py-8 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Credits */}
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Powered By
            </h3>
            <p className="text-sm text-primary-foreground/80 mb-2">
              Built with xAI & Supabase
            </p>
            <p className="text-xs text-primary-foreground/60">
              Open source water conservation initiative
            </p>
          </div>

          {/* Data Sources */}
          <div>
            <h3 className="font-semibold mb-4">Data Sources</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li className="flex items-center gap-2">
                <ExternalLink className="h-3 w-3" />
                <span>CGWB - Central Ground Water Board</span>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="h-3 w-3" />
                <span>IMD - India Meteorological Department</span>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="h-3 w-3" />
                <span>OpenStreetMap - Geographic Data</span>
              </li>
            </ul>
          </div>

          {/* Government Schemes */}
          <div>
            <h3 className="font-semibold mb-4">Government Initiatives</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <a 
                  href="https://jalshakti-dowr.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary-foreground transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  Jal Shakti Ministry
                </a>
              </li>
              <li>
                <a 
                  href="https://cgwb.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary-foreground transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  CGWB Guidelines
                </a>
              </li>
              <li>
                <a 
                  href="https://mausam.imd.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary-foreground transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  IMD Weather Data
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center">
          <p className="text-sm text-primary-foreground/80">
            © {new Date().getFullYear()} RTRWH Assessor. Supporting India's water conservation goals.
          </p>
          <p className="text-xs text-primary-foreground/60 mt-2">
            This tool promotes sustainable water management practices in line with national water security objectives.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;