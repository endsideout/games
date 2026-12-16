        {/* Labs — open-ended tools, each a static page outside the router */}
        <div className="mb-10">
          <h2 className="text-gray-800 font-black text-2xl mb-4 text-center">🔬 Labs</h2>
          {LABS.map((lab) => (
            <a
              key={lab.href}
              href={lab.href}
              className="block bg-white/95 rounded-3xl shadow-2xl border-4 border-amber-300 p-6 hover:scale-[1.02] transition-transform duration-200"
            >
              <div className="flex items-center gap-5">
                <div
                  className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
                  style={{ background: "linear-gradient(135deg, #F7C948, #F59E0B)" }}
                >
                  <span aria-hidden="true">{lab.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-black text-gray-800">{lab.name}</h3>
                    {lab.badge && (
                      <span className="text-xs font-bold text-amber-700 bg-amber-100 rounded-full px-2 py-0.5">
                        {lab.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm font-semibold mb-1">{lab.tagline}</p>
                  <p className="text-gray-500 text-xs leading-snug">{lab.description}</p>
                </div>
                <div
                  className="flex-shrink-0 px-5 py-3 text-white font-black rounded-full shadow-lg text-sm"
                  style={{ background: "linear-gradient(135deg, #F59E0B, #EA580C)" }}
                >
                  Open Lab →
                </div>
              </div>
            </a>
          ))}
        </div>

        <h2 className="text-gray-800 font-black text-2xl mb-4 text-center">📚 Modules</h2>