export default function PanelCard({ title, right, children, className = "", bodyClassName = "p-4" }) {
    return (
        <section className={`bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm ${className}`}>
            <header className="flex items-center justify-between bg-white border-b border-slate-100 text-slate-900 px-4 py-2.5">
                <h3 className="text-sm font-bold tracking-wide">{title}</h3>
                {right && <div className="text-xs">{right}</div>}
            </header>
            <div className={bodyClassName}>{children}</div>
        </section>
    );
}