import React from 'react';

export default function DashboardGrid({ items }){
  // items: [{ title, icon, bg, onClick or to }]
  return (
    <div className="container mt-3">
      <div className="row g-3">
        {items.map((it, idx)=> (
          <div key={idx} className="col-6 col-md-4 col-lg-3">
            <div className={`p-3 h-100 rounded shadow-sm d-flex flex-column justify-content-center align-items-center text-center`} style={{background: it.bg || '#f8f9fa', cursor: it.onClick ? 'pointer' : 'default'}} onClick={it.onClick}>
              <div style={{fontSize: 28, marginBottom: 8}}>{it.icon || '📚'}</div>
              <div style={{fontWeight:600}}>{it.title}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
