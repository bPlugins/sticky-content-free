	import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
	import { __ } from '@wordpress/i18n';

	import Welcome from '../../../../bpl-tools/Admin/Welcome/Free';
	import Demos from '../../../../bpl-tools/Admin/Demos';
	// The Base components take the plan data as a prop, so these pages make no request to api.bplugins.com.
	// Update utils/product-21019.json when the plans change.
	import Pricing from '../../../../bpl-tools/Admin/Pricing/Base';
	import FeatureCompare from '../../../../bpl-tools/Admin/FeatureCompare/Base';

	import Layout from './Layout';
	import GoogleFontsSetting from './GoogleFontsSetting';
	import { demoInfo, pricingInfo, productInfo, welcomeInfo } from '../utils/data';

	const App = (props) => {
		const { adminUrl } = props;
		const product = productInfo();

		return <Router>
			<Routes>
				<Route path='/' element={<Layout {...props} />}>
					<Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

					<Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

					<Route path='demos' element={<Demos demoInfo={demoInfo()} {...props} />} />

				<Route path='pricing' element={<Pricing pricingInfo={pricingInfo()} options={{}} {...props} product={product} />} />

				<Route path='feature-comparison' element={<FeatureCompare plans={['free', 'pro']} {...props} product={product} ctaBanner={{ description: __('Sticky Content Pro adds the features marked Pro above and priority support, with a 14-day money-back guarantee.', 'sticky-menu-block') }} />} />


					<Route path='settings' element={<GoogleFontsSetting {...props} />} />

					<Route path='*' element={<Navigate to='/welcome' replace />} />
				</Route>
			</Routes>
		</Router>
	}
	export default App;
