import { X } from "lucide-react";
export default function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className={`modal ${wide ? "modal-wide" : ""}`}>
        <header className="modal-header">
          <div>
            <span className="eyebrow">EXPENSEFLOW</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
