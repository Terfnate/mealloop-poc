'use client';

import { T, type TKey } from '@/lib/data';
import { orderId } from '@/lib/store';
import { GoButton, Head, NotHere, QrIcon, useApp } from '../ui';

export function Customer() {
  const { s, d } = useApp();
  const t = (k: TKey) => T[s.lang][k];
  const stg = s.stage;
  const isReturn = s.stepIdx === 3;
  const notOut = ['ready', 'stored', 'reissue'].includes(stg);

  const meal = notOut ? (
    <div className="card"><h4>{t('packing')}</h4><p className="muted small">{t('packingBody')}</p></div>
  ) : stg === 'issued' ? (
    <div className="card">
      <h4>{t('onWay')}</h4>
      <p className="muted small">{t('onWayBody').replace('{order}', orderId(s))}</p>
      <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'received' })}>{t('received')}</button></div>
    </div>
  ) : (
    <div className="card">
      <h4>{t('arrived')}</h4>
      <p className="muted small">{t('arrivedBody')}</p>
      <p className="small" style={{ marginTop: 8, fontWeight: 600 }}>{t('reminder')}</p>
    </div>
  );

  const ret = stg === 'delivered' ? (
    <div className="card">
      <h4>{t('returnTitle')}</h4>
      <p className="muted small">{t('returnBody')}</p>
      <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'handover' })}>{t('handover')}</button></div>
    </div>
  ) : stg === 'returned' ? (
    <div className="card"><h4>{t('returnTitle')}</h4><p className="small">{t('pending')}</p></div>
  ) : s.pointsCredited ? (
    <div className="card"><h4>{t('credited')} <span className="points-plus">+30</span></h4><p className="muted small">{t('redeem')}</p></div>
  ) : (
    <div className="card"><h4>{t('returnTitle')}</h4><p className="muted small">{t('noReturn')}</p></div>
  );

  const pts = (
    <div className="card points">
      <div>
        <div className="small" style={{ color: '#A8C4B8' }}>{t('points')}</div>
        <div className="points-n" key={s.points}>{s.points}</div>
      </div>
      <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="none" stroke="#A9D6C3" strokeWidth="3" strokeDasharray="58 11.1" transform="rotate(-60 16 16)" />
      </svg>
    </div>
  );

  const boxes = (
    <div className="card">
      <h4 style={{ fontSize: 15 }}>{t('boxes')}</h4>
      <div className="box-list">
        <button className="box-row" type="button" onClick={() => d({ type: 'passport' })}>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><QrIcon /><b dir="ltr">ML-000482</b></span>
          <span className="muted small">{t('viewPassport')}</span>
        </button>
        <div className="box-row is-static"><QrIcon /><b dir="ltr">ML-000517</b></div>
        <div className="box-row is-static"><QrIcon /><b dir="ltr">ML-000533</b></div>
      </div>
      <div className="row-actions"><button className="btn btn-line btn-small" type="button" onClick={() => d({ type: 'passport' })}><QrIcon /> {t('scan')}</button></div>
    </div>
  );

  return (
    <>
      <Head
        sys="Customer app"
        title={isReturn ? 'Return empties, earn points' : 'The meal arrives as usual'}
        lede={isReturn ? 'Handed back at the next delivery.' : 'In Arabic or English.'}
      />
      <div className="cust-layout">
        <div className="phone">
          <div className="phone-screen" dir={s.lang === 'ar' ? 'rtl' : 'ltr'} lang={s.lang}>
            <div className="phone-bar" dir="ltr"><span>9:41</span><span>5G</span></div>
            <div className="phone-app">
              <div className="app-head">
                <span className="app-brand">MealLoop</span>
                <button className="lang" type="button" onClick={() => d({ type: 'lang' })}>{t('langBtn')}</button>
              </div>
              {isReturn ? <>{ret}{pts}{meal}</> : <>{meal}{ret}{pts}</>}
              {!isReturn && boxes}
            </div>
          </div>
        </div>
        <div className="panel cust-explain">
          {isReturn ? (
            <>
              <h3>How returns work</h3>
              <ol>
                <li>Empties go in a closed bag.</li>
                <li>The driver takes the bag at the next delivery.</li>
                <li>+30 points once checked.</li>
              </ol>
              {stg === 'delivered' && <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'handover' })}>Hand over the bag</button></div>}
              {stg === 'returned' && <div className="row-actions"><GoButton step={4}>Follow it to inspection</GoButton></div>}
            </>
          ) : (
            <>
              <h3>For the customer, nothing changes</h3>
              <ol>
                <li>Meals arrive as usual.</li>
                <li>A reminder to return the empties.</li>
                <li>Scan any QR to see it is clean.</li>
              </ol>
              {stg === 'issued' && <div className="row-actions"><button className="btn btn-primary" type="button" onClick={() => d({ type: 'received' })}>Deliver the meal</button></div>}
              {stg === 'delivered' && <div className="row-actions"><GoButton step={3}>Next: return</GoButton></div>}
            </>
          )}
          {notOut && <div style={{ marginTop: 14 }}><NotHere msg="Not delivered yet." /></div>}
        </div>
      </div>
    </>
  );
}
