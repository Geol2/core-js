/**
 * @author big9401 
 * @description 1. init dworks base : app.js
 * 				2. common setting values
 * 				3. common module init after DOM load
 * 				4. load Timing : jquery.min.js -> core/utils.js -> core/ExAjax.js -> core/event.js -> app.js -> pages/*.js
 * @since 2024.06.17
 */

// 차후 완성되면 사용하도록 변경 예정..
// import Ajax from './core/ajax.js';
// import Utils from './core/utils.js';
// import Event from './core/event.js';

// 전역 네임스페이스 정의서
window.APP = {
	core: [],  // core 모듈들이 등록
	pages: [], // pages 모듈들이 등록
	config: {} // 공통 설정값
};
	
function _loadConfig() {
	function _getMeta(name, fallback) {
		// 메타정보를 가져오는 유틸리티 함수
		var el = document.querySelector('meta[name="' + name + '"]');
		return el ? el.getAttribute('content') : (fallback || '');
	}
	
	APP.config = {
		contextPath: _getMeta('contextPath', ''),
		loginDeptCd: _getMeta('loginDeptCd', ''),
		logingUserId: _getMeta('logingUserDd', ''),
		logingUserNm : _getMeta('loginUserName', ''),
	};
}
	
// 공통모듈 초기화 : core/ 하위 모듈들의 init() 순서대로 호출
function _initCoreModules() {
	
	// core 모듈 초기화 로직
	var modules = ['utils', 'ajax', 'event'];
	
	modules.forEach(function(name) {
		// name = 'utils', 'ajax', 'event' 순서대로 core 모듈 초기화
		// 필요 시 core 모듈명 추가 가능
		var mod = APP.core[name];
		if (mod && typeof mod.init === 'function') {
			try {
				mod.init();
			} catch(e) {
				console.error('[APP] core/' + name + '.init() failed:', e);
			}
		} else {
			console.warn('[APP] core/' + name + ' 모듈을 찾을 수 없습니다.');
		}
	});
}

// 현재 페이지 모듈 자동 실행
function _initPageModule() {	
	var pageKey = document.body.dataset.page;
	if(!pageKey) {
		// data-page 없으면 기존 방식 사용
		return;
	}
	
	var parts = pageKey.split('-'); // 예: 'board-list' -> ['board', 'list']
	var ns    = parts[0];           // 예: 'board' -> 'board' 네임스페이스
	var name  = parts[1];           // 예: 'list' -> 'list' 모듈명
	
	var module = APP.pages[ns] && APP.pages[ns][name];
	
	if(!module) {
		console.warn('[APP] 페이지 모듈을 찾을 수 없습니다.' + pageKey);
		return;
	}
	if(typeof module.init !== 'function') {
		console.warn('[APP] init()이 없는 모듈입니다.' + pageKey);
		return;
	}
	
	try {
		// 예상외 오류 방지를 위해 try-catch로 감싸서 에러 로그 출력
		module.init();
	} catch(e) {
		console.error('[APP] 페이지 모듈 init() 실패 (' + pageKey + ') : ', e);
	}
}

// DOM 준비 후 실행
document.addEventListener('DOMContentLoaded', function() {
	_loadConfig();        // 1. 공통 설정값 로드
	_initCoreModules();   // 2. core 모듈 초기화
	_initPageModule();    // 3. 페이지 모듈 초기화
});