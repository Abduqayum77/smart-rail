import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';
import { optimizeSchedule } from './energyModel';
import './style.css';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const initial = {
    trainType: 'passenger',
    distance: 350,
    speed: 90,
    stops: 3,
    load: 70,
    gradient: 0.4,
    dwell: 8,
    maxExtra: 15,
};
const fields = [
    [
        'distance',
        'Route distance',
        'km',
        10,
        1500,
        1,
        'Total distance of the journey. A longer route will generally require more energy, all else being equal.',
    ],
    [
        'speed',
        'Baseline average speed',
        'km/h',
        20,
        160,
        1,
        "Average speed planned in the original timetable. This is not the train's maximum permitted speed.",
    ],
    [
        'stops',
        'Number of stops',
        '',
        0,
        20,
        1,
        'Number of intermediate station stops. Stopping and accelerating again can affect energy use and journey time.',
    ],
    [
        'load',
        'Train load',
        '%',
        0,
        100,
        1,
        'A simplified estimate of how heavily the train is loaded. It is not an exact passenger count or freight weight.',
    ],
    [
        'gradient',
        'Average route gradient',
        '%',
        -2,
        4,
        0.1,
        'Average track slope. Positive values mean an uphill tendency; negative values mean downhill. +1% means a rise of 1 metre per 100 metres horizontally. Real routes have changing gradients, so one average value is a simplification.',
    ],
    [
        'dwell',
        'Station dwell time per stop',
        'min',
        0,
        180,
        1,
        'Average time the train stands at each station stop, in minutes. It contributes to scheduled journey time.',
    ],
    [
        'maxExtra',
        'Maximum extra journey time',
        '%',
        0,
        30,
        1,
        'Maximum percentage increase in journey time allowed for the alternative schedule. For example, 10% allows it to take up to 10% longer than the baseline.',
    ],
];
const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: '#edf0f5' } },
    },
};
function Cover({ onEnter }) {
    return (
        <div className="cover-wrap">
            <div className="cover-card">
                <div className="cover-company">
                    <div className="cover-mark">UZ</div>
                    <div>
                        <strong>JSC UZBEKISTAN RAILWAYS</strong>
                        <small>RAILWAY SYSTEM ENGINEERING PROJECT</small>
                    </div>
                </div>
                <div className="cover-main">
                    <div className="cover-kicker">RESEARCH & DIGITAL INNOVATION</div>
                    <h1>SmartRail</h1>
                    <h2>
                        AI-Assisted Railway Energy Prediction
                        <br />& Timetable Optimization
                    </h2>
                    <p>A web-based decision-support prototype for Uzbekistan Railways</p>
                </div>
                <div className="cover-author">
                    <small>PREPARED BY</small>
                    <h3>Sotvoldiev Abdukayum</h3>
                    <p>Logistics & Economic Analysis Specialist</p>
                    <p>Department of Economic Analysis & Forecasting</p>
                    <div className="cover-id">
                        <span>STUDENT ID</span>
                        <b>202680414</b>
                    </div>
                </div>
                <div className="cover-footer">
                    <div>
                        <b>ORGANIZATION</b>
                        <span>JSC Uzbekistan Railways</span>
                        <span>7 T. Shevchenko Street, Tashkent, Uzbekistan</span>
                    </div>
                    <div>
                        <b>CONTACT</b>
                        <span>+998 (71) 238-80-00</span>
                        <span>info@railway.uz</span>
                    </div>
                    <div>
                        <b>PROJECT STATUS</b>
                        <span>University research prototype</span>
                        <span>Demonstration data only</span>
                    </div>
                </div>
                <button className="enter-button" onClick={onEnter}>
                    Enter SmartRail <span>→</span>
                </button>
                <p className="cover-note">
                    Academic prototype only — not an official operational system of Uzbekistan
                    Railways.
                </p>
            </div>
        </div>
    );
}
function Help({ text }) {
    return (
        <details className="field-help">
            <summary>
                ⓘ <span>What does this mean?</span>
            </summary>
            <p>{text}</p>
        </details>
    );
}

export default function App() {
    const [entered, setEntered] = useState(false),
        [form, setForm] = useState(initial),
        [result, setResult] = useState(null),
        [runs, setRuns] = useState(0),
        [error, setError] = useState('');
    const change = (k, v) => setForm((p) => ({ ...p, [k]: k === 'trainType' ? v : Number(v) }));
    function submit(e) {
        e.preventDefault();
        setError('');
        if (Object.entries(form).some(([k, v]) => k !== 'trainType' && !Number.isFinite(v))) {
            setError('Please enter valid numbers.');
            return;
        }
        if (form.distance <= 0 || form.speed <= 0 || form.load < 0 || form.load > 100) {
            setError('Please check the distance, speed, and train load values.');
            return;
        }
        const r = optimizeSchedule(
            {
                distance: form.distance,
                trainType: form.trainType,
                speed: form.speed,
                stops: form.stops,
                load: form.load,
                gradient: form.gradient,
                dwell: form.dwell,
            },
            form.maxExtra,
        );
        setResult(r);
        setRuns((n) => n + 1);
    }
    const chart = (vals, label) => ({
        labels: ['Baseline schedule', 'Alternative schedule'],
        datasets: [
            {
                label,
                data: vals,
                backgroundColor: ['#9aa9bf', '#31a77b'],
                borderRadius: 7,
                maxBarThickness: 65,
            },
        ],
    });
    if (!entered) return <Cover onEnter={() => setEntered(true)} />;
    return (
        <div className="layout">
            <aside className="sidebar">
                <div className="brand">
                    <b>S</b>
                    <div>
                        <strong>SmartRail</strong>
                        <small>ENERGY INTELLIGENCE</small>
                    </div>
                </div>
                <p className="side-label">WORKSPACE</p>
                <a className="nav active" href="#overview">
                    ▦ &nbsp; Overview
                </a>
                <a className="nav" href="#planner">
                    ⌁ &nbsp; Schedule planner
                </a>
                <a className="nav" href="#results">
                    ◫ &nbsp; Energy analysis
                </a>
                <button className="back-cover" onClick={() => setEntered(false)}>
                    ← Project cover
                </button>
                <div className="side-bottom">
                    <i />
                    <div>
                        <strong>Prototype mode</strong>
                        <small>Simulated data only</small>
                    </div>
                </div>
            </aside>
            <main>
                <header className="topbar">
                    <div>
                        <small className="eyebrow">RAILWAY SYSTEM ENGINEERING · 202680414</small>
                        <h1>Energy planning dashboard</h1>
                        <p>Explore how timetable choices may influence railway energy use.</p>
                    </div>
                    <span className="demo">● DEMO ENVIRONMENT</span>
                </header>
                <div className="profile-strip">
                    <strong>Sotvoldiev Abdukayum</strong>
                    <span>Logistics & Economic Analysis Specialist</span>
                    <span>JSC Uzbekistan Railways</span>
                </div>
                <div className="notice">
                    <b>!</b>
                    <div>
                        <strong>Research prototype — not for live railway operations.</strong>
                        <br />
                        Values come from an illustrative JavaScript model, not official Uzbekistan
                        Railways measurements.
                    </div>
                </div>
                <section id="overview" className="metrics">
                    <article>
                        <small>MODEL STATUS</small>
                        <strong>Ready</strong>
                        <p>● Browser-based estimator</p>
                    </article>
                    <article>
                        <small>SCENARIOS TESTED</small>
                        <strong>{runs}</strong>
                        <p>This browser session</p>
                    </article>
                    <article>
                        <small>LAST ESTIMATED SAVING</small>
                        <strong>{result ? result.savingPct.toFixed(1) + '%' : '—'}</strong>
                        <p>Illustrative comparison</p>
                    </article>
                </section>
                <section id="planner" className="columns">
                    <article className="panel">
                        <div className="panel-title">
                            <div>
                                <small className="eyebrow">SCENARIO INPUT</small>
                                <h2>Train schedule planner</h2>
                            </div>
                            <span>01 / INPUT</span>
                        </div>
                        <p className="intro">
                            Enter a sample journey. Select “What does this mean?” below any field to
                            see its explanation.
                        </p>
                        <form onSubmit={submit}>
                            <label>
                                Train category
                                <select
                                    value={form.trainType}
                                    onChange={(e) => change('trainType', e.target.value)}
                                >
                                    <option value="passenger">Passenger train</option>
                                    <option value="freight">Freight train</option>
                                </select>
                                <Help text="Choose passenger or freight. The illustrative formula uses a different base energy factor for each category." />
                            </label>
                            {fields.map(([k, label, unit, min, max, step, help]) => (
                                <label key={k}>
                                    {label}
                                    {unit ? ` (${unit})` : ''}
                                    <input
                                        type="number"
                                        min={min}
                                        max={max}
                                        step={step}
                                        value={form[k]}
                                        onChange={(e) => change(k, e.target.value)}
                                        required
                                    />
                                    <Help text={help} />
                                </label>
                            ))}
                            <button type="submit">
                                Run energy analysis <b>→</b>
                            </button>
                            {error && <p className="error">{error}</p>}
                            <p className="hint">
                                The demo tests slower speed profiles while respecting the maximum
                                extra journey-time percentage.
                            </p>
                        </form>
                    </article>
                    <article className="panel method">
                        <small className="eyebrow">HOW IT WORKS</small>
                        <h2>Analysis process</h2>
                        {[
                            ['1', 'Input validation', 'Check route and train parameters.'],
                            ['2', 'Energy estimation', 'Apply the illustrative JavaScript model.'],
                            ['3', 'Schedule search', 'Compare permitted speed options.'],
                            [
                                '4',
                                'Result comparison',
                                'Display energy and journey-time differences.',
                            ],
                        ].map(([n, t, d]) => (
                            <div className="step" key={n}>
                                <b>{n}</b>
                                <div>
                                    <strong>{t}</strong>
                                    <p>{d}</p>
                                </div>
                            </div>
                        ))}
                        <div className="tip">
                            <strong>Model note</strong>
                            <p>
                                This version uses a transparent formula, not a trained
                                machine-learning model. Genuine AI needs suitable railway data and
                                validation.
                            </p>
                        </div>
                    </article>
                </section>
                <section id="results" className="results">
                    <div className="section-head">
                        <div>
                            <small className="eyebrow">OUTPUT</small>
                            <h2>Energy analysis</h2>
                        </div>
                        <span>02 / RESULTS</span>
                    </div>
                    {!result ? (
                        <div className="empty">
                            <b>↗</b>
                            <strong>Your analysis will appear here</strong>
                            <p>Enter a sample journey and run the analysis.</p>
                        </div>
                    ) : (
                        <>
                            <div className="summary">
                                <article className="saving">
                                    <small>ESTIMATED ENERGY DIFFERENCE</small>
                                    <strong>{result.savingPct.toFixed(1)}%</strong>
                                    <p>
                                        <b>{result.saving.toLocaleString()} kWh</b> lower estimated
                                        energy use.
                                    </p>
                                    <small>ILLUSTRATIVE RESULT</small>
                                </article>
                                <article>
                                    <small>Baseline energy</small>
                                    <strong>{result.baseline.energy.toLocaleString()}</strong>
                                    <p>kWh · original schedule</p>
                                </article>
                                <article>
                                    <small>Alternative energy</small>
                                    <strong>{result.alternative.energy.toLocaleString()}</strong>
                                    <p>kWh · suggested profile</p>
                                </article>
                                <article>
                                    <small>Extra journey time</small>
                                    <strong>{result.alternative.extra.toFixed(1)}%</strong>
                                    <p>Compared with baseline</p>
                                </article>
                            </div>
                            <div className="charts">
                                <article className="panel">
                                    <h3>Energy comparison</h3>
                                    <p>Estimated consumption in kWh</p>
                                    <div className="chart">
                                        <Bar
                                            data={chart(
                                                [result.baseline.energy, result.alternative.energy],
                                                'Energy (kWh)',
                                            )}
                                            options={chartOptions}
                                        />
                                    </div>
                                </article>
                                <article className="panel">
                                    <h3>Journey time comparison</h3>
                                    <p>Estimated running time in hours</p>
                                    <div className="chart">
                                        <Bar
                                            data={chart(
                                                [result.baseline.time, result.alternative.time],
                                                'Time (hours)',
                                            )}
                                            options={chartOptions}
                                        />
                                    </div>
                                </article>
                            </div>
                            <article className="panel details">
                                <h3>Alternative scenario details</h3>
                                <div className="detail-grid">
                                    <div>
                                        <small>Suggested average speed</small>
                                        <b>{result.alternative.speed.toFixed(1)} km/h</b>
                                    </div>
                                    <div>
                                        <small>Baseline average speed</small>
                                        <b>{result.baseline.speed.toFixed(1)} km/h</b>
                                    </div>
                                    <div>
                                        <small>Alternative journey time</small>
                                        <b>{result.alternative.time.toFixed(2)} h</b>
                                    </div>
                                    <div>
                                        <small>Extra journey time</small>
                                        <b>{result.alternative.extra.toFixed(1)}%</b>
                                    </div>
                                </div>
                                <p className="disclaimer">
                                    Simplified illustrative calculation. It excludes signalling,
                                    track capacity, acceleration curves, train interactions, weather
                                    and safety constraints.
                                </p>
                            </article>
                        </>
                    )}
                </section>
                <footer>
                    SMART RAIL · UNIVERSITY RESEARCH PROTOTYPE{' '}
                    <span>Concept for Uzbekistan railway energy planning</span>
                </footer>
            </main>
        </div>
    );
}
