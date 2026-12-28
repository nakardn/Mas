const routes = {
  reported: {
    title: 'Verify the citation in the document',
    description: 'Identify the tax year, document issuer and exact provision cited. Ask for the published instrument and commencement date for the treatment claimed. If the document concerns liquidation, check the separate regulations condition in Amendment 132 §89(c)(2).',
    link: '#ordinance/סעיף_64א1',
    label: 'Read the provision and evidence',
  },
  house: {
    title: 'Read the house-company rules',
    description: 'Section 64 has its own eligibility and request rules. Prepare the company’s ownership, assets and activities, actual request, and the profit rights used for any attribution.',
    link: '#ordinance/סעיף_64',
    label: 'Open the §64 house-company guide',
  },
  family: {
    title: 'Read the family-company rules',
    description: 'Section 64א uses a representative taxpayer. Prepare the company’s request and status records, relationships and rights to profits, and the linked reporting for the company and representative.',
    link: '#ordinance/סעיף_64א',
    label: 'Open the §64א family-company guide',
  },
  foreign: {
    title: 'Check the foreign entity’s own treatment',
    description: 'Identify the jurisdiction, legal entity and tax status there, then establish how Israel classifies the entity and its income for the year. Gather the formation documents, foreign filings and any Israeli decision.',
    link: '#year-end/cross-border/overseas',
    label: 'Open the cross-border evidence guide',
  },
};

export function bindTransparentCompanyWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'transparentCompanyWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="transparentCompanyTitle" tabindex="-1">Transparent company · חברה שקופה</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§64א1 · COMMENCEMENT AND COMPANY RECORDS</span>
      <h3>Start with the provision your records actually cite</h3>
      <p>Amendment 132 enacted §64א1 in 2002. It tied the general framework to the commencement of the required regulations and set a separate commencement condition for the liquidation rules. MAS has yet to verify an operative §64א1 election or liquidation relief.</p>
      <div class="dp-layout">
        <div>
          <label for="transparentCompanyRoute">What are you reviewing?</label>
          <select id="transparentCompanyRoute">
            <option value="reported">A document that cites §64א1</option>
            <option value="house">A house company · §64</option>
            <option value="family">A family company · §64א</option>
            <option value="foreign">An entity treated as transparent abroad</option>
          </select>
        </div>
        <div class="dp-output" id="transparentCompanyResult" aria-live="polite"></div>
      </div>
      <h4>What the public record shows</h4>
      <ol>
        <li><strong>2002.</strong> Amendment 132 §89(c)(1) tied the framework and specified related changes, including the repeal of §64א, to the required regulations. Section 89(c)(2) separately tied the liquidation provision to its own regulations. <a href="./legal/evidence/amendment-132.pdf#page=52">Read the commencement clauses</a>.</li>
        <li><strong>2018.</strong> In HCJ 8193/17 the court recorded that the regulations had not been made. It struck the petition after the state reported progress on draft legislation. <a href="./legal/evidence/followup-transparent-company-judgment.pdf#page=1">Read the judgment</a>.</li>
        <li><strong>2021.</strong> The government bill proposed repeal. The Knesset approved splitting the entire chapter containing that proposal from the main bill on 25 October. <a href="./legal/evidence/followup-transparent-company-bill2021.pdf#page=1">Read the proposal</a> · <a href="./legal/evidence/followup-transparent-company-split2021.pdf#page=1">Read the split record</a>.</li>
      </ol>
    </div>`;
  document.getElementById('companyWorkspace').insertAdjacentElement('afterend', panel);
  const select = panel.querySelector('select');
  const result = panel.querySelector('#transparentCompanyResult');
  function render() {
    const route = routes[select.value];
    result.innerHTML = `<h4>${route.title}</h4><p>${route.description}</p><p><a href="${route.link}">${route.label}</a></p>`;
  }
  select.addEventListener('change', render);
  render();
}
