package ru.steam.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import java.io.IOException;

// При каждом запросе берём актуальную роль и блокировку из БД.
public class SessionRefreshFilter extends OncePerRequestFilter {
    private final UserDetailsService users;
    public SessionRefreshFilter(UserDetailsService users) { this.users=users; }
    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
        var auth=SecurityContextHolder.getContext().getAuthentication();
        if(auth!=null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            UserDetails current;
            try { current=users.loadUserByUsername(auth.getName()); }
            catch(UsernameNotFoundException e) { current=null; }
            if(current==null || !current.isEnabled()) {
                SecurityContextHolder.clearContext();
                if(req.getSession(false)!=null) req.getSession(false).invalidate();
                res.setStatus(403); res.setContentType("application/json;charset=UTF-8");
                res.getWriter().write("{\"message\":\"Аккаунт заблокирован или удалён\"}");
                return;
            }
            SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated(current,null,current.getAuthorities()));
        }
        chain.doFilter(req,res);
    }
}
