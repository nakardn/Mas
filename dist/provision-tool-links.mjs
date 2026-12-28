const routePattern = /^(salary|year-end|investments|learn|forms)(\/[a-z0-9-]+)*$/;

export const PROVISION_TOOL_LABELS = {
 calculation: 'Limited calculation',
 preparation: 'Guided preparation',
 forms: 'Official forms and services'
};

export function provisionToolLinks(guide) {
 return (guide?.links ?? []).map(([label, route]) => {
  if (!routePattern.test(route)) throw new Error('Unsupported directory route: '+route);
  let kind = 'preparation';
  if (route === 'forms' || route.startsWith('forms/')) kind = 'forms';
  else if (guide.status === 'partial' && !guide.preparationLinks?.includes(route)) kind = 'calculation';
  return {label, route, kind};
 });
}
