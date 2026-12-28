import {compareSalary} from './salary-impact.mjs';

self.onmessage = ({data:{options,grid}}) => {
  try {
    self.postMessage(compareSalary(options).scan(grid));
  } catch (error) {
    self.postMessage({status:'UNKNOWN',reason:error.message});
  }
};
