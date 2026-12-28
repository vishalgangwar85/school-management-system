import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, StatusBadge, ProgressBar } from '../../components/shared/UI';

export default function StudentFees() {
  const [fees,    setFees]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/fees')
      .then(r => setFees(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total   = fees.reduce((s,f)=>s+f.amount,0);
  const paid    = fees.filter(f=>f.status==='paid').reduce((s,f)=>s+f.amount,0);
  const pending = total - paid;
  const pct     = total ? +((paid/total)*100).toFixed(0) : 0;

  return (
    <div>
      <PageHeader title="Fee Details" subtitle="Your fee payment history" badge={{ text:'FINANCE', color:'amber' }} />

      {fees.length > 0 && (
        <div className="card card-glow mb-5" style={{ padding:'1.25rem' }}>
          <div className="page-grid grid-3 mb-4">
            {[
              { l:'Total Fees',    v:`₹${total.toLocaleString()}`,   hex:'#f1f5f9'  },
              { l:'Paid',         v:`₹${paid.toLocaleString()}`,    hex:'#34d399'  },
              { l:'Remaining',    v:`₹${pending.toLocaleString()}`, hex:'#fbbf24'  },
            ].map(s=>(
              <div key={s.l} style={{ textAlign:'center' }}>
                <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.4rem', fontWeight:700, color:s.hex }}>{s.v}</p>
                <p style={{ fontSize:'0.72rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', marginTop:'0.25rem' }}>{s.l}</p>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem', marginBottom:'0.375rem' }}>
              <span style={{ color:'#94a3b8' }}>Payment Progress</span>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, color:pct>=100?'#34d399':'#fbbf24' }}>{pct}%</span>
            </div>
            <ProgressBar value={pct} max={100} color={pct>=100?'green':'amber'} />
          </div>
        </div>
      )}

      <div className="card card-glow">
        {loading ? <Skeleton /> : fees.length===0 ? (
          <EmptyState icon="💳" title="No fee records" subtitle="Your fee records will appear here" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Type</th><th>Amount</th><th>Month</th><th>Due Date</th><th>Paid On</th><th>Status</th></tr>
              </thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f._id}>
                    <td><span className="badge badge-purple" style={{textTransform:'capitalize'}}>{f.type}</span></td>
                    <td><span style={{ fontFamily:"'JetBrains Mono',monospace", color:'#00e5ff', fontSize:'0.875rem' }}>₹{f.amount?.toLocaleString()}</span></td>
                    <td style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{f.month||'—'}</td>
                    <td style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{f.dueDate?new Date(f.dueDate).toLocaleDateString('en-IN'):'—'}</td>
                    <td style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{f.paidDate?new Date(f.paidDate).toLocaleDateString('en-IN'):'—'}</td>
                    <td><StatusBadge status={f.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
