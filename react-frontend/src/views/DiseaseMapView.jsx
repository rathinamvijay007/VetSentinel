import React from 'react';
import DiseaseMap from '../components/visualization/DiseaseMap';

export default function DiseaseMapView({ onReturnToDashboard, onInspectOutbreak }) {
    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Expanded GIS Spatial Surveillance Map</h1>
                    <p>Full-screen interactive spatial epidemiology map with containment rings, risk zoning, and cluster inspection.</p>
                </div>
                <div className="page-heading-actions">
                    <button className="btn btn-secondary btn-sm" onClick={onReturnToDashboard}>
                        ← Return to Dashboard
                    </button>
                </div>
            </div>

            <div className="card-panel">
                <div className="card-panel-body" style={{ padding: 0 }}>
                    <DiseaseMap onInspectOutbreak={onInspectOutbreak} minHeight="580px" />
                </div>
            </div>
        </section>
    );
}
