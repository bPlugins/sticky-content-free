import { __ } from '@wordpress/i18n';
import { Outlet, Link, useLocation } from 'react-router-dom';

import Header from '../../../../bpl-tools/Admin/Header/Free';

const getNavigation = () => [
	{ name: __('Welcome', 'sticky-menu-block'), href: '/welcome' },
	{ name: __('Demos', 'sticky-menu-block'), href: '/demos' },
	{ name: __('Pricing', 'sticky-menu-block'), href: '/pricing' },
	{ name: __('Feature Comparison', 'sticky-menu-block'), href: '/feature-comparison' },
	{ name: __('Settings', 'sticky-menu-block'), href: '/settings' }
];

const Layout = (props) => {
	

	const location = useLocation();

	return <div className='bPlDashboard'>
		<Header {...props}>
			<nav className='bPlDashboardNav'>
				{getNavigation() // Hide link for premium users
					?.map((item, index) => <Link
						key={index}
						to={item.href}
						className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
					>
						{item.name}
					</Link>)}
			</nav>
		</Header>

		<main className='bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;