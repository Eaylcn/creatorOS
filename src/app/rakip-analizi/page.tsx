export default function RakipAnaliziPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
          <span className="material-symbols-outlined text-[40px]">query_stats</span>
        </div>
        <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-3 leading-tight">
          Yakında
        </h2>
        <p className="text-on-surface-variant font-medium text-[0.875rem] max-w-md mb-10">
          YouTube Data API entegrasyonu ile rakip kanallarını analiz edin.
        </p>

        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15] max-w-lg w-full">
          <h3 className="text-lg font-bold mb-6 text-left">Planlanan Özellikler</h3>
          <ul className="space-y-4 text-left">
            {[
              { icon: "person_add", label: "Rakip kanal takibi (elle ekleme)" },
              { icon: "search", label: "Oyun bazlı video arama" },
              { icon: "compare", label: "Video vs Shorts performans karşılaştırma" },
              { icon: "trending_up", label: "Trend pattern analizi (AI destekli)" },
              { icon: "lightbulb", label: "Kişisel strateji önerisi" },
            ].map((feature) => (
              <li key={feature.label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-[16px]">
                    {feature.icon}
                  </span>
                </div>
                <span className="text-[0.875rem] text-on-surface-variant font-medium">
                  {feature.label}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 p-4 bg-surface-container-low rounded-xl">
            <p className="text-[0.6875rem] text-on-surface-variant">
              YouTube Data API key&apos;inizi{" "}
              <a href="/ayarlar" className="text-primary font-bold hover:underline">
                Ayarlar
              </a>
              {" "}sayfasından ekleyebilirsiniz.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
