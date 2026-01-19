import React, { useEffect, useRef, useMemo } from 'react';
import htm from 'htm';
import * as d3 from 'd3';

const html = htm.bind(React.createElement);

const KaplanMeierChart = ({
    data,
    width = 800,
    height = 500,
    showCensor = true,
    showCI = false,
    showGrid = true,
    customColors = {},
    fontSize = 12,
    chartId = "km-chart",
    axisLabels = { x: 'Time', y: 'Survival Probability' },
    groupLabels = {},
    pValueText = null,
    pValuePosition = { x: 70, y: 10 },
    fontFamily = 'system-ui, sans-serif',
    groupLineStyles = {},
    strokeWidth = 2.5
}) => {
    const svgRef = useRef(null);

    // Normalize input
    const isGrouped = !Array.isArray(data);
    const groups = isGrouped ? data : { 'All': data };
    const groupNames = Object.keys(groups);

    // Colors: Use custom if available, else default
    const getColor = (group) => {
        if (customColors && customColors[group]) return customColors[group];
        const defaultScale = d3.scaleOrdinal(d3.schemeCategory10).domain(groupNames);
        return defaultScale(group);
    };

    // Helper to get display name
    const getDisplayName = (group) => groupLabels[group] || group;

    useEffect(() => {
        if (!svgRef.current) return;

        // Dynamic margins
        const margin = { top: 40, right: 150, bottom: 60 + (fontSize - 12), left: 60 + (fontSize - 12) };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove(); // Clear previous

        const chart = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // 1. Determine Scales
        let maxTime = 0;
        groupNames.forEach(g => {
            const last = groups[g][groups[g].length - 1];
            if (last && last.time > maxTime) maxTime = last.time;
        });

        const xScale = d3.scaleLinear()
            .domain([0, maxTime * 1.05])
            .range([0, innerWidth]);

        const yScale = d3.scaleLinear()
            .domain([0, 1])
            .range([innerHeight, 0]);

        // 2. Grid & Axes
        if (showGrid) {
            chart.append("g")
                .attr("class", "grid")
                .attr("transform", `translate(0,${innerHeight})`)
                .call(d3.axisBottom(xScale).tickSize(-innerHeight).tickFormat("").ticks(10))
                .style("stroke-dasharray", "3,3")
                .style("color", "#e2e8f0");

            chart.append("g")
                .attr("class", "grid")
                .call(d3.axisLeft(yScale).tickSize(-innerWidth).tickFormat("").ticks(10))
                .style("stroke-dasharray", "3,3")
                .style("color", "#e2e8f0");
        }

        // X Axis
        chart.append("g")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(xScale))
            .style("font-size", `${fontSize}px`)
            .style("font-family", fontFamily);

        chart.append("text")
            .attr("text-anchor", "middle")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 40 + (fontSize - 12))
            .style("font-size", `${fontSize + 2}px`)
            .style("font-weight", "600")
            .style("font-family", fontFamily)
            .text(axisLabels.x);

        // Y Axis
        chart.append("g")
            .call(d3.axisLeft(yScale))
            .style("font-size", `${fontSize}px`)
            .style("font-family", fontFamily);

        chart.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", "rotate(-90)")
            .attr("y", -45 - (fontSize - 12))
            .attr("x", -innerHeight / 2)
            .style("font-size", `${fontSize + 2}px`)
            .style("font-weight", "600")
            .style("font-family", fontFamily)
            .text(axisLabels.y);

        // 3. Draw Lines & CI
        groupNames.forEach(group => {
            const groupData = groups[group];
            const color = getColor(group);

            // Determine Line Style for this group
            const mbStyle = groupLineStyles ? (groupLineStyles[group] || 'solid') : 'solid';
            let dashArray = null;
            if (mbStyle === 'dashed') dashArray = "6,4";
            if (mbStyle === 'dotted') dashArray = "2,3";

            const line = d3.line()
                .curve(d3.curveStepAfter)
                .x(d => xScale(d.time))
                .y(d => yScale(d.survival));

            if (showCI) {
                const area = d3.area()
                    .curve(d3.curveStepAfter)
                    .x(d => xScale(d.time))
                    .y0(d => yScale(d.lowerCI || d.survival))
                    .y1(d => yScale(d.upperCI || d.survival));

                chart.append("path")
                    .datum(groupData)
                    .attr("fill", color)
                    .attr("fill-opacity", 0.2)
                    .attr("d", area);
            }

            chart.append("path")
                .datum(groupData)
                .attr("fill", "none")
                .attr("stroke", color)
                .attr("stroke-width", strokeWidth)
                .attr("stroke-dasharray", dashArray)
                .attr("d", line);

            // 4. Censoring Marks
            if (showCensor) {
                const censoredPoints = groupData.filter(d => d.nCensored > 0);
                chart.selectAll(`.censor-mark-${group}`)
                    .data(censoredPoints)
                    .enter()
                    .append("line")
                    .attr("x1", d => xScale(d.time))
                    .attr("x2", d => xScale(d.time))
                    .attr("y1", d => yScale(d.survival) - 3)
                    .attr("y2", d => yScale(d.survival) + 3)
                    .attr("stroke", color)
                    .attr("stroke-width", 2);
            }
        });

        // 5. Legend
        const legend = svg.append("g")
            .attr("transform", `translate(${width - 140}, ${margin.top})`);

        groupNames.forEach((group, i) => {
            const row = legend.append("g").attr("transform", `translate(0, ${i * (fontSize + 8)})`);

            row.append("rect")
                .attr("width", fontSize)
                .attr("height", fontSize)
                .attr("fill", getColor(group));

            row.append("text")
                .attr("x", fontSize + 8)
                .attr("y", fontSize - 2)
                .style("font-size", `${fontSize}px`)
                .style("fill", "var(--color-text)")
                .style("font-family", fontFamily)
                .text(getDisplayName(group));
        });

        // 6. P-Value Text
        if (pValueText) {
            chart.append("text")
                .attr("x", (pValuePosition.x / 100) * innerWidth)
                .attr("y", (pValuePosition.y / 100) * innerHeight)
                .attr("text-anchor", "start")
                .style("font-size", `${fontSize + 2}px`)
                .style("font-weight", "bold")
                .style("font-family", fontFamily)
                .style("fill", "var(--color-text)")
                .text(pValueText);
        }

    }, [data, width, height, showCensor, showCI, showGrid, customColors, fontSize, axisLabels, groupLabels, pValueText, pValuePosition, fontFamily, groupLineStyles, strokeWidth]);

    return html`
    <div style=${{ background: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
      <svg id=${chartId} ref=${svgRef} width=${width} height=${height} style=${{ display: 'block', margin: '0 auto', fontFamily: fontFamily }}></svg>
    </div>
  `;
};

export default KaplanMeierChart;
